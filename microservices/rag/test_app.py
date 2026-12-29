import json
import unittest
from unittest.mock import patch

import app


class RagTests(unittest.TestCase):
    def setUp(self):
        self.section = {"id": "U22.12", "title": "Columnas incompatibles", "source": "Manual de Usuario",
                        "excerpt": "Compara los encabezados con la plantilla. Corrige los nombres."}
        self.model = "gemma4:e2b"

    def test_incompatible_inference_uses_troubleshooting_source_without_generation(self):
        with patch.object(app, "chat_models", return_value=[{"name": self.model}]), patch.object(
            app, "search", return_value=({"U22.12": self.section}, "revision")
        ), patch.object(app, "ollama") as ollama:
            result = app.answer({"model": self.model, "message": "No coinciden las columnas del archivo de inferencia"}, routing="rule")
        self.assertEqual(result["mode"], "guided")
        self.assertEqual([source["id"] for source in result["sources"]], ["U22.12"])
        ollama.assert_not_called()
        self.assertFalse(app.incompatible_columns("¿Qué hago si al preprocesar faltan columnas?"))

    def test_long_generated_text_uses_short_document_extract(self):
        payload = {"message": {"content": json.dumps({"reply": "texto " * 90, "citations": ["U22.12"]})}}
        with patch.object(app, "chat_models", return_value=[{"name": self.model}]), patch.object(
            app, "search", return_value=({"U22.12": self.section}, "revision")
        ), patch.object(app, "ollama", return_value=payload):
            result = app.answer({"model": self.model, "message": "¿Cómo se usa el manual?"}, routing="rule")
        self.assertEqual(result["mode"], "excerpt")
        self.assertLess(len(result["reply"].split()), 75)

    def test_followup_reuses_only_current_sources_and_known_topic(self):
        class Index:
            revision = "revision"

            def get_sections(self, ids):
                return {key: {"title": "Comparar versiones", "excerpt": "En Historial Modelos elige Comparar versiones."}
                        for key in ids if key == "U13.10"}

        payload = {"previous_ids": ["U13.10"], "index_revision": "revision"}
        with patch.object(app, "INDEX", Index()):
            self.assertEqual(list(app.previous_sources("¿Puedes resumir eso?", payload, "Comparar versiones")), ["U13.10"])
            self.assertFalse(app.previous_sources("¿Y eso se puede exportar a PDF?", payload, "Comparar versiones"))
            self.assertFalse(app.previous_sources("Cambiando de tema, ¿dónde se compara eso?", payload, "Comparar versiones"))
            self.assertFalse(app.previous_sources("¿Puedes resumir eso?", {**payload, "index_revision": "antiguo"}, "Comparar versiones"))
            self.assertFalse(app.previous_sources("¿Puedes resumir eso?", {**payload, "previous_ids": ["T13.10"]}, "Comparar versiones"))

    def test_reuse_retries_search_if_model_cannot_answer(self):
        answer = {"mode": "generated", "retrieval": "searched_after_reuse"}
        with patch.object(app, "chat_models", return_value=[{"name": self.model}]), patch.object(
            app, "previous_sources", return_value={"U22.12": self.section}
        ), patch.object(app, "INDEX", type("Index", (), {"revision": "revision"})()), patch.object(
            app, "search", return_value=({"U22.12": self.section}, "revision")
        ) as search, patch.object(app, "respond", side_effect=[{"mode": "abstention"}, answer]):
            result = app.answer({"model": self.model, "message": "¿Puedes explicar eso?", "previous_question": "Consulta anterior"}, routing="rule")
        self.assertEqual(result, {**answer, "routing": "rule"})
        search.assert_called_once()

    def test_gemma_routes_greeting_and_external_requests_without_retrieval(self):
        index = type("Index", (), {"revision": "revision"})()
        for route, question in [("welcome", "Hola"), ("off_topic", "Dame una receta")]:
            with self.subTest(route=route), patch.object(app, "INDEX", index), patch.object(
                app, "chat_models", return_value=[{"name": self.model}]
            ), patch.object(app, "decide_route", return_value=(route, "")), patch.object(app, "search") as search:
                result = app.answer({"model": self.model, "message": question}, routing="gemma")
            self.assertEqual(result["retrieval"], "none")
            self.assertEqual(result["mode"], route)
            self.assertEqual(result["sources"], [])
            search.assert_not_called()

    def test_gemma_reuse_uses_only_sources_validated_by_index(self):
        sources = {"U22.12": self.section}
        index = type("Index", (), {"revision": "revision", "get_sections": lambda self, ids: sources})()
        with patch.object(app, "INDEX", index), patch.object(
            app, "chat_models", return_value=[{"name": self.model}]
        ), patch.object(app, "decide_route", return_value=("reuse", "")), patch.object(
            app, "respond", return_value={"mode": "generated", "retrieval": "reused"}
        ) as respond, patch.object(app, "search") as search:
            result = app.answer({
                "model": self.model, "message": "Aclárame esa parte",
                "previous_question": "Columnas", "previous_ids": ["U22.12"], "index_revision": "revision",
            }, routing="gemma")
        self.assertEqual(result["routing"], "reuse")
        self.assertEqual(respond.call_args.args[2], sources)
        search.assert_not_called()

    def test_new_task_searches_even_if_router_reuses_training(self):
        index = type("Index", (), {"revision": "rev"})()
        with patch.object(app, "INDEX", index), patch.object(
            app, "chat_models", return_value=[{"name": self.model}]
        ), patch.object(app, "eligible_sources", return_value={"U09.00": self.section}), patch.object(
            app, "decide_route", return_value=("reuse", "")
        ), patch.object(app, "search", return_value=({}, "rev")) as search:
            result = app.answer({"model": self.model, "message": "¿Cómo hago una inferencia?",
                                 "previous_question": "¿Cómo entreno un modelo?"}, routing="gemma")
        search.assert_called_once_with("¿Cómo hago una inferencia?")
        self.assertEqual(result["routing"], "search")

    def test_router_requires_verbatim_evidence_for_reuse(self):
        sources = {"U22.12": self.section}
        with patch.object(app, "ollama", return_value={"message": {"content": json.dumps({
            "domain": "platform", "route": "reuse", "query": "", "support": "Una frase que nunca aparece en el fragmento",
        })}}):
            self.assertEqual(app.decide_route("¿Puedes explicarlo?", "Columnas", sources), ("search", ""))
        with patch.object(app, "ollama", return_value={"message": {"content": json.dumps({
            "domain": "platform", "route": "reuse", "query": "", "support": "Compara los encabezados con la plantilla.",
        })}}):
            self.assertEqual(app.decide_route("¿Puedes explicarlo?", "Columnas", sources), ("reuse", ""))

    def test_no_prior_evidence_preserves_original_question(self):
        with patch.object(app, "decide_scope", return_value="platform"):
            self.assertEqual(app.decide_route("¿Puedo editar la nota de otro usuario?", "", {}), ("search", ""))
        with patch.object(app, "ollama", return_value={"message": {"content": '{"scope":"reuse"}'}}):
            with self.assertRaises(ValueError):
                app.decide_route("¿Puedes explicarlo?", "Columnas", {})

    def test_next_step_requires_current_evidence_and_no_new_task(self):
        text = "### U06.00 · Ingesta\n**Siguiente** U07.00\nSube el archivo."
        self.assertEqual(next(app.user_sections(text))[3], "Sube el archivo.")

        class Index:
            revision = "current"
            next_sections = app.next_sections(text, {"U07.00"})

            def get_sections(self, ids):
                return {key: {} for key in ids}

        payload = {"previous_question": "¿Cómo cargo datos?", "previous_ids": ["U06.00"], "index_revision": "current"}
        with patch.object(app, "INDEX", Index()):
            for message in ["¿Y luego?", "luego que hago con eso", "¿y qué debo hacer después?"]:
                self.assertEqual(app.continuation(message, payload), "U07.00")
            self.assertIsNone(app.continuation("¿Y luego cómo cambio de tema?", payload))
            self.assertIsNone(app.continuation("y luego", {**payload, "index_revision": "old"}))

    def test_unique_title_match_survives_low_similarity(self):
        class Index:
            revision = "revision"
            records = {"1": {"id": "U08.10", "title": "Parquet y descarga CSV"}}

            def dense_scores(self, vector):
                return {"1": 0.3}

            def lexical_ranks(self, terms):
                return {"1": 1}

        with patch.object(app, "INDEX", Index()), patch.object(app, "query_vector", return_value=[]):
            self.assertIn("U08.10", app.search("¿Qué es Parquet?")[0])
            self.assertFalse(app.search("Parquet aplicado a astronomía")[0])

    def test_manual_aliases_require_the_whole_question(self):
        text = """### U09.00 · ¿Cómo entreno un modelo?
**Consultas** Cómo entrenar un modelo | Quiero entrenar un modelo
Elige una tarea.
"""
        questions = app.manual_questions(text)
        self.assertEqual(questions[app.normalized_question("Como entreno un modelo")], "U09.00")
        self.assertEqual(questions[app.normalized_question("¿Cómo entrenar un modelo?")], "U09.00")
        self.assertNotIn(app.normalized_question("Cómo entrenar un modelo de clasificación"), questions)
        self.assertEqual(next(app.user_sections(text))[3], "Elige una tarea.")

    def test_general_platform_usage_is_grounded_instead_of_greeting(self):
        index = type("Index", (), {"revision": "rev", "get_sections": lambda self, ids: {
            key: {"id": key} for key in ids
        }})()
        with patch.object(app, "INDEX", index), patch.object(
            app, "chat_models", return_value=[{"name": self.model}]
        ), patch.object(app, "decide_route") as route:
            result = app.answer({"model": self.model, "message": "como se usa la plataforma?"})
        self.assertEqual(result["routing"], "orientation")
        self.assertEqual([source["id"] for source in result["sources"]], ["U01.01", "U01.06"])
        self.assertIn("Inferencia", result["reply"])
        route.assert_not_called()
        self.assertFalse(app.platform_orientation("¿Cómo uso D-Science para descargar un reporte?"))

    def test_hybrid_routes_scope_before_invoking_heuristics(self):
        index = type("Index", (), {"revision": "rev"})()
        with patch.object(app, "INDEX", index), patch.object(
            app, "chat_models", return_value=[{"name": self.model}]
        ), patch.object(app, "decide_scope", return_value="off_topic"), patch.object(
            app, "previous_sources"
        ) as reuse, patch.object(app, "search") as search:
            result = app.answer({"model": self.model, "message": "Escríbeme un cuento."}, routing="hybrid")
        self.assertEqual(result["mode"], "off_topic")
        self.assertEqual(result["sources"], [])
        reuse.assert_not_called()
        search.assert_not_called()

    def test_hybrid_leaves_all_document_decisions_to_the_rule(self):
        sources = {"U22.12": self.section}
        index = type("Index", (), {"revision": "rev"})()
        with patch.object(app, "INDEX", index), patch.object(
            app, "chat_models", return_value=[{"name": self.model}]
        ), patch.object(app, "decide_scope", return_value="platform"), patch.object(
            app, "previous_sources", return_value=sources
        ) as reuse, patch.object(app, "decide_route") as semantic_route, patch.object(
            app, "respond", return_value={"mode": "generated", "retrieval": "reused"}
        ) as respond:
            payload = {"model": self.model, "message": "¿Y cómo reviso eso?", "previous_question": "Archivo de inferencia"}
            result = app.answer(payload, routing="hybrid")
        self.assertEqual(result["routing"], "hybrid_rule")
        self.assertEqual(respond.call_args.args[2], sources)
        reuse.assert_called_once_with(payload["message"], payload, payload["previous_question"])
        semantic_route.assert_not_called()

    def test_identical_query_reuses_vector_but_new_query_computes_again(self):
        app.query_vector.cache_clear()
        self.addCleanup(app.query_vector.cache_clear)
        with patch.object(app, "embed", return_value=[[1, 0]]) as embed:
            app.query_vector("primera pregunta")
            app.query_vector("primera pregunta")
            app.query_vector("otra pregunta")
        self.assertEqual(embed.call_count, 2)


if __name__ == "__main__":
    unittest.main()
