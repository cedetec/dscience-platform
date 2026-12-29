export const indicators = [
  ["bias", "Sesgo medio", "Estimación menos valor real"],
  ["inertia", "Inercia", "Dispersión dentro de los grupos"],
  ["bic", "BIC", "Ajuste penalizado por complejidad"],
  ["aic", "AIC", "Criterio de información de Akaike"],
  ["accuracy", "Exactitud", "Proporción de aciertos", true],
  ["f1_macro", "F1 macro", "Equilibrio entre precisión y sensibilidad", true],
  ["precision_macro", "Precisión macro", "Aciertos entre las predicciones de cada clase", true],
  ["recall_macro", "Sensibilidad macro", "Casos reales detectados por clase", true],
  ["mae", "MAE", "Error absoluto medio en unidades del objetivo"],
  ["mse", "MSE", "Error cuadrático medio"],
  ["r2_score", "R²", "Ajuste respecto a la media. El óptimo es 1"],
  ["n_clusters", "Grupos", "Sin contar los puntos de ruido"],
  ["silhouette", "Silueta", "De −1 a 1. Mayor indica mejor separación"],
  ["davies_bouldin", "Davies–Bouldin", "Menor indica grupos más diferenciados"],
  ["calinski_harabasz", "Calinski–Harabasz", "Mayor indica más separación relativa"],
  ["n_noise", "Ruido", "Registros sin grupo"],
  ["noise_ratio", "Proporción de ruido", "Sobre el total de registros", true],
];

export const params = {
  algorithm: "Algoritmo", targetColumn: "Objetivo", testSize: "Datos de prueba",
  n_estimators: "Árboles", max_depth: "Profundidad máxima", n_neighbors: "Vecinos",
  max_iter: "Iteraciones máximas", maxIter: "Iteraciones máximas", alpha: "Alpha",
  kernel: "Kernel", clustersK: "Grupos solicitados", eps: "Radio (ε)", minSamples: "Muestras mínimas",
};
const algorithms = {
  rf: "Random Forest", ridge: "Ridge", knn: "KNN", svm: "SVM",
  dbscan: "DBSCAN", kmeans: "K-Means", gmm: "Mezcla gaussiana",
};

export function format(value, percent = false) {
  if (percent && value > 0.9999 && value < 1) return ">99,99%";
  return value.toLocaleString("es-CL", {
    style: percent ? "percent" : "decimal",
    maximumSignificantDigits: Number.isInteger(value) && !percent ? 21 : 4,
  });
}

export function parameter(key, value, task) {
  if (value == null) return key === "max_depth" && value === null ? "Sin límite" : "—";
  if (key === "algorithm") {
    if (value === "lr") return task === "classification" ? "Regresión logística" : "Regresión lineal";
    return Object.hasOwn(algorithms, value) ? algorithms[value] : String(value);
  }
  if (typeof value === "number") return format(value, key === "testSize");
  return String(value);
}

export function configuration({ hyper, metrics }) {
  const config = hyper && typeof hyper === "object" ? { ...hyper } : {};
  if (metrics?.algorithm) config.algorithm ??= metrics.algorithm;
  if (metrics?.test_size != null) config.testSize ??= metrics.test_size;
  return config;
}
