// Ejecutar el flujo completo: adquisición + predicción
async function runExecution() {

    // TODO: llamar a acquisition-service y a prediction-service (tarea 7)

    const error = new Error("Orchestrator is not implemented");
    error.code = "NOT_IMPLEMENTED";
    throw error;
}

module.exports = {
    runExecution
};