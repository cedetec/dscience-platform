export async function handleUpload(files) {
  if (!files || files.length === 0) {
    alert("Selecciona al menos un archivo primero.");
    return;
  }

  const formData = new FormData();

  // Agrega todos los archivos seleccionados
  files.forEach((file) => {
    formData.append("files", file); // "files" es el nombre del campo
  });

  try {
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      alert("Archivos subidos correctamente ✅");
    } else {
      alert("Error al subir los archivos ❌");
    }
  } catch (error) {
    console.error("Error al subir archivos:", error);
    alert("Error al subir los archivos ❌");
  }
}
