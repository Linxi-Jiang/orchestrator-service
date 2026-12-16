const orchestratorService = require("../services/orchestrator.service");

// Comprobar que el servicio está vivo
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "orchestrator-service"
    });
}

// Ejecutar el flujo completo
async function createExecution(req, res) {
    try {
        const result = await orchestratorService.runExecution();
        res.status(200).json(result);

    } catch (error) {
        console.error(error);

        if (error.code === "UPSTREAM_TIMEOUT") {
            return res.status(504).json({ message: "Gateway Timeout", detail: error.message });
        }

        if (error.code === "UPSTREAM_ERROR") {
            return res.status(502).json({ message: "Bad Gateway", detail: error.message });
        }

        res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = {
    health,
    createExecution
};