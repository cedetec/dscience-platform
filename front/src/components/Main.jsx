import { ArrowRight, Boxes, Tags, TrendingUp, MessagesSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { hasDscienceSession } from "../services/dscienceAuthBridge";
import Footer from "./Footer";
import "./Landing.css";

const capabilities = [
  [TrendingUp, "Predicción", "Estima valores numéricos a partir de observaciones anteriores."],
  [Tags, "Clasificación", "Asigna categorías conocidas a registros nuevos con un modelo entrenado."],
  [Boxes, "Agrupamiento", "Encuentra grupos de registros similares en datos sin etiquetas."],
  [MessagesSquare, "Asistente conversacional", "Consulta el manual desde el chat y revisa las fuentes de cada respuesta."],
];

export default function Inicio() {
  const authenticated = hasDscienceSession();
  return <main className="research">
    <section className="research-cover">
      <img className="research-architecture" src="/dscience-architecture.webp" alt="Arquitectura de D-Science y servicios de predicción, clasificación, agrupamiento y asistencia" fetchPriority="high"/>
      <div>
        <h1>Ciencia de datos para la <span>investigación colaborativa</span></h1>
        <p>Prepara datos, entrena modelos y compara sus versiones para aplicar tus resultados a nuevos registros.</p>
        <div className="d-flex gap-3 flex-wrap">
          <Link to={authenticated ? "/dashboard" : "/login"} className="btn btn-primary">
            {authenticated ? "Ir a inferencia" : "Iniciar sesión"} <ArrowRight size={18}/>
          </Link>
          <Link to="/docs" className="btn btn-light">Ver documentación</Link>
        </div>
      </div>
    </section>
    <section className="research-tools" aria-labelledby="tools-title">
      <h2 id="tools-title">Funcionalidades principales</h2>
      <div>{capabilities.map(([Icon, title, description]) => (
        <article key={title}><Icon size={25}/><h3>{title}</h3><p>{description}</p></article>
      ))}</div>
    </section>
    <Footer />
  </main>;
}
