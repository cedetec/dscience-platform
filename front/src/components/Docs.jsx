import { ArrowLeft, BookOpen, CodeXml, Download, ExternalLink } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import "./Docs.css";

const documents = [
  {
    id: "manual-de-usuario",
    title: "Manual de usuario",
    description: "Aprende a preparar datos, entrenar modelos, ejecutar inferencias e interpretar los resultados.",
    info: "PDF · Edición de diciembre de 2026",
  },
  {
    id: "tesis-d-science",
    title: "Tesis de D-Science",
    description: "Diseño e implementación de plataforma de ciencia de datos para investigación colaborativa.",
    authors: "Cristobal Gallardo y Vicente Santos · USACH, 2025",
    info: "174 páginas · PDF · 12,5 MB",
  },
  {
    id: "tesis-gabriel-valdez",
    title: "Tesis de Gabriel Valdez",
    description: "Desarrollo de un prototipo de inteligencia artificial conversacional para el uso asistido de una plataforma de ciencia de datos.",
    authors: "Gabriel Isaac Valdez Nole · USACH, 2025",
    info: "179 páginas · PDF · 39,9 MB",
  },
  {
    id: "tesis-vicente-rojas",
    title: "Tesis de Vicente Rojas",
    description: "Desarrollo de un prototipo de asistente con inteligencia artificial conversacional para la consulta y análisis de información sobre instrumentos de financiamiento de investigación y desarrollo.",
    authors: "Vicente Rojas Martínez · USACH, 2026",
    info: "92 páginas · PDF · 3,5 MB",
  },
];

function DownloadLink({ id, title }) {
  return <a className="btn btn-light" href={`/documentos/${id}.pdf`} download
    aria-label={`Descargar ${title}`}><Download size={17}/> Descargar</a>;
}

function Reader({ document }) {
  const url = `/documentos/${document.id}.pdf`;
  return <main className="docs-reader">
    <div className="docs-bar">
      <Link to="/docs"><ArrowLeft size={18}/> Documentación</Link>
      <h1>{document.title}</h1>
      <div className="docs-actions">
        <a className="btn btn-light" href={url} target="_blank" rel="noreferrer">
          <ExternalLink size={17}/> Abrir PDF
        </a>
        <DownloadLink {...document}/>
      </div>
    </div>
    <object key={url} data={url} type="application/pdf" aria-label={document.title}>
      <p>Tu navegador requiere abrir el documento en otra pestaña. <a href={url} target="_blank" rel="noreferrer">Abrir PDF</a></p>
    </object>
  </main>;
}

export default function Docs() {
  const [params] = useSearchParams();
  const selected = documents.find(doc => doc.id === params.get("leer"));
  if (selected) return <Reader document={selected}/>;
  return <main className="docs-library">
    <h1>Documentación</h1>
    <div className="docs-grid">
      {documents.map(doc => (
        <article key={doc.id}>
          <div className="docs-cover"><img alt="" src={`/documentos/${doc.id}.png`}/></div>
          <div className="docs-description">
            <h2>{doc.title}</h2>
            <p>{doc.description}</p>
            {doc.authors && <p className="docs-authors">{doc.authors}</p>}
            <small>{doc.info}</small>
            <div className="docs-actions">
              <Link className="btn btn-primary" to={`?leer=${doc.id}`} aria-label={`Leer ${doc.title} en línea`}>
                <BookOpen size={17}/> Leer en línea
              </Link>
              <DownloadLink {...doc}/>
            </div>
          </div>
        </article>
      ))}
    </div>
    <a className="docs-reference" href="/doxygen-static/html/index.html" target="_blank" rel="noreferrer">
      <CodeXml size={20}/> Referencia técnica en Doxygen <ExternalLink size={16}/>
    </a>
  </main>;
}
