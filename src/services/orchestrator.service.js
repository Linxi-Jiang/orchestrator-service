const crypto = require("crypto");

// Hacer un POST con JSON a otro microservicio
async function postJson(url, body) {

    let response;

    try {
        response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(15000)   // máximo 15 segundos
        });
    } catch (err) {
        // No se ha podido contactar, o ha tardado demasiado
        const error = new Error(`No se pudo contactar con ${url}: ${err.message}`);
        error.code = err.name === "TimeoutError" ? "UPSTREAM_TIMEOUT" : "UPSTREAM_ERROR";
        throw error;
    }

    // El otro servicio ha respondido, pero con error (4xx o 5xx)
    if (!response.ok) {
        const error = new Error(`${url} ha respondido ${response.status}`);
        error.code = "UPSTREAM_ERROR";
        throw error;
    }

    return await response.json();
}

// Ejecutar el flujo completo: adquisición + predicción
async function runExecution() {

    // Identificador para seguir esta petición en los logs de los 3 servicios
    const correlationId = crypto.randomUUID();

    // Fase 1: adquisición y preparación de datos
    const sample = await postJson(process.env.ACQUISITION_URL, {});
    console.log("Muestra recibida:", sample.dataId, sample.features);

    // Fase 2: normalización y predicción
    const result = await postJson(process.env.PREDICTION_URL, {
        features: sample.features,
        meta: {
            dataId: sample.dataId,
            source: "orchestrator",
            correlationId: correlationId,
            featureCount: sample.featureCount
        }
    });
    console.log("Predicción recibida:", result.predictionId, result.prediction);

    // Respuesta compacta para el frontend (según el contrato)
    return {
        dataId: sample.dataId,
        predictionId: result.predictionId,
        prediction: result.prediction,
        timestamp: result.timestamp
    };
}

module.exports = {
    runExecution
};