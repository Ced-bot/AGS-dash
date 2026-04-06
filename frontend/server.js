const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Servir archivos estáticos de React build
app.use(express.static(path.join(__dirname, "build")));

// Proxy endpoints (igual que proxy.js)
app.post("/ags/financeiro", async (req, res) => {
  try {
    const response = await axios({
      method: "GET",
      url: "https://app.agssolucoes.com.br/Financeiro",
      headers: {
        Authorization: req.headers.authorization,
        "Content-Type": "application/json",
      },
      data: req.body,
    });

    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
});

app.post("/ags/importacao", async (req, res) => {
  try {
    const defaultBody = {
      status: "",
      tipo_processo: "PROPRIO",
      empresa_id: null,
      despachante_id: null,
      purchase_order: "",
      di_numero: "",
      numero_referencia: "",
      proforma: "",
      data_pedido_de: "",
      data_pedido_ate: "",
      embarque_saida_de: "",
      embarque_saida_ate: "",
      embarque_chegada_de: "",
      embarque_chegada_ate: "",
      data_finalizado_de: "",
      data_finalizado_ate: "",
      valor_pedido_min: null,
      valor_pedido_max: null,
      page: 1,
      pagesize: 100,
    };

    const response = await axios({
      method: "GET",
      url: "https://app.agssolucoes.com.br/Importacao",
      headers: {
        Authorization: req.headers.authorization,
        "Content-Type": "application/json",
      },
      data: { ...defaultBody, ...(req.body || {}) },
    });

    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
});

app.post("/ags/participantes", async (req, res) => {
  try {
    const defaultBody = {
      perfil: "Todos",
      situacao: "Ativo",
      nome: "",
      documento: "",
      uf: "",
      cidade: "",
      data_cadastro_de: "",
      data_cadastro_ate: "",
      data_alteracao_de: "",
      data_alteracao_ate: "",
      limite_credito_min: 0,
      limite_credito_max: 9999999,
      cli_regiao_id: 0,
      cli_vendedor_id: 0,
      cli_classificacao_id: 0,
      cli_consumidor: false,
      cli_simples: false,
      cli_orgao_publico: false,
      offset: 0,
      pagesize: 10,
    };

    const response = await axios({
      method: "GET",
      url: "https://app.agssolucoes.com.br/Participantes",
      headers: {
        Authorization: req.headers.authorization,
        "Content-Type": "application/json",
      },
      data: { ...defaultBody, ...(req.body || {}) },
    });

    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
});

app.post("/ags/login", async (req, res) => {
  try {
    const response = await axios.post("https://app.agssolucoes.com.br/Acesso/login", req.body, { headers: { "Content-Type": "application/json" } });

    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
});

// Servir React index.html para todas las rutas no matching (SPA fallback)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "build", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
