"""Índice persistente Chroma y señal léxica en memoria."""
from array import array
from contextlib import closing
import sqlite3
import threading

import chromadb
from chromadb.config import Settings


def legacy_vectors(path, revision, rows):
    if not path.is_file():
        return None
    with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as previous:
        if previous.execute("SELECT revision FROM metadata WHERE id=1").fetchone() != (revision,):
            return None
        saved = previous.execute("SELECT section,title,source,body,vector FROM fragments ORDER BY id").fetchall()
    if [item[:4] for item in saved] != rows:
        return None
    vectors = []
    for *_, blob in saved:
        vector = array("f")
        vector.frombytes(blob)
        vectors.append(vector.tolist())
    return vectors


class ManualIndex:
    def __init__(self, path, revision, rows, embed, legacy_path):
        self.revision = revision
        self.sections = {}
        self.records = {}
        self.lock = threading.Lock()
        self.lexical = sqlite3.connect(":memory:", check_same_thread=False)
        self.lexical.execute("CREATE VIRTUAL TABLE lexical USING fts5(title,body,tokenize='unicode61 remove_diacritics 2')")
        client = chromadb.PersistentClient(path=str(path), settings=Settings(anonymized_telemetry=False))
        self.collection = client.get_or_create_collection(
            name="manual_" + revision, configuration={"hnsw": {"space": "cosine"}}, embedding_function=None
        )
        if self.collection.count() != len(rows):
            vectors = legacy_vectors(legacy_path, revision, rows)
            for offset in range(0, len(rows), 12):
                batch = rows[offset:offset + 12]
                batch_vectors = vectors[offset:offset + len(batch)] if vectors is not None else [
                    vector.tolist() for vector in embed([f"title: {title} | text: {body}" for _, title, _, body in batch])
                ]
                self.collection.upsert(
                    ids=[str(i) for i in range(offset + 1, offset + len(batch) + 1)],
                    embeddings=batch_vectors,
                    documents=[body for _, _, _, body in batch],
                    metadatas=[{"section": section, "title": title, "source": source} for section, title, source, _ in batch],
                )
        data = self.collection.get(include=["documents", "metadatas"])
        for key, body, meta in zip(data["ids"], data["documents"], data["metadatas"]):
            section = meta["section"]
            record = {"id": section, "title": meta["title"], "source": meta["source"], "excerpt": body}
            self.records[key] = record
            self.sections.setdefault(section, []).append(record)
            self.lexical.execute("INSERT INTO lexical(rowid,title,body) VALUES (?, ?, ?)", (int(key), meta["title"], body))
        self.lexical.commit()

    def get_sections(self, ids):
        result = {}
        for section in ids:
            fragments = self.sections.get(section, [])
            if fragments:
                result[section] = {
                    **fragments[0],
                    "excerpt": "\n\n".join(fragment["excerpt"] for fragment in fragments)[:3000],
                }
        return result

    def dense_scores(self, vector):
        result = self.collection.query(query_embeddings=[vector.tolist()],
                                       n_results=min(len(self.records), 24), include=["distances"])
        return {key: 1 - distance for key, distance in zip(result["ids"][0], result["distances"][0])}

    def lexical_ranks(self, terms):
        if not terms:
            return {}
        with self.lock:
            rows = self.lexical.execute(
                "SELECT rowid FROM lexical WHERE lexical MATCH ? ORDER BY bm25(lexical, 3, 1) LIMIT 15",
                (" OR ".join(f'"{term}"' for term in terms),)
            ).fetchall()
        return {str(row[0]): rank for rank, row in enumerate(rows, 1)}
