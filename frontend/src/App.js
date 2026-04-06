import React, { useState, useEffect, useRef } from "react";
import { Spin, Input, Row, Col, Form, Button, Modal, Space, message } from "antd";
import dayjs from "dayjs";
import { hacerConsultaFinanceiroAPI, hacerConsultaImportacaoAPI, hacerConsultaParticipantesAPI } from "./api";
import { generarExcelMultiHojas } from "./excel";
import ApiParamsCard from "./components/ApiParamsCard";
import { financeiroFields, financeiroInitialParams } from "./configs/financeiroConfig";
import { importacaoFields, importacaoInitialParams } from "./configs/importacaoConfig";
import { participantesFields, participantesInitialParams } from "./configs/participantesConfig";
import "antd/dist/reset.css";

function App() {
  const [licId, setLicId] = useState(127);
  const [filialId, setFilialId] = useState(1);
  const [financeiroParams, setFinanceiroParams] = useState(financeiroInitialParams);
  const [importacaoParams, setImportacaoParams] = useState(importacaoInitialParams);
  const [participantesParams, setParticipantesParams] = useState(participantesInitialParams);
  const [financeiroModalOpen, setFinanceiroModalOpen] = useState(false);
  const [importacaoModalOpen, setImportacaoModalOpen] = useState(false);
  const [participantesModalOpen, setParticipantesModalOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const didLogin = useRef(false);

  const relogin = async () => {
    const loginRes = await fetch("/ags/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "admin.eduardo@intermaquinas.com.br",
        password: "123456",
      }),
    });

    const loginData = await loginRes.json();

    localStorage.setItem("token", loginData.token);
    setToken(loginData.token);

    return loginData.token;
  };

  const runWithAutoRelogin = async (requestFn, params, currentToken) => {
    let res = await requestFn(params, currentToken);

    if (res && res.error && res.error === "Request failed with status code 500") {
      const newToken = await relogin();
      res = await requestFn(params, newToken);
    }

    return res;
  };

  const handleFinanceiroParamChange = (key, value) => {
    setFinanceiroParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleImportacaoParamChange = (key, value) => {
    setImportacaoParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleParticipantesParamChange = (key, value) => {
    setParticipantesParams((prev) => ({ ...prev, [key]: value }));
  };

  const sanitizeImportacaoParams = (params) => {
    const numericOrNullKeys = ["empresa_id", "despachante_id", "valor_pedido_min", "valor_pedido_max"];

    const numericKeys = ["page", "pagesize"];

    const clean = { ...params };

    numericOrNullKeys.forEach((key) => {
      const value = clean[key];
      if (value === "" || value === null || value === undefined) {
        clean[key] = null;
      } else {
        clean[key] = Number(value);
      }
    });

    numericKeys.forEach((key) => {
      clean[key] = Number(clean[key]);
    });

    return clean;
  };

  useEffect(() => {
    if (didLogin.current) return;
    didLogin.current = true;

    const login = async () => {
      setLoading(true);

      try {
        const res = await fetch("/ags/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: "admin.eduardo@intermaquinas.com.br",
            password: "123456",
          }),
        });

        const data = await res.json();

        if (!data.autenticado) {
          message.error("Falha no login");
          setLoading(false);
          return;
        }

        setLicId(data.lic_id);
        setFilialId(data.filial_id);

        localStorage.setItem("token", data.token);
        setToken(data.token);

        message.success("Login realizado");
      } catch (err) {
        message.error("Erro ao conectar com o servidor");
      } finally {
        setLoading(false);
      }
    };

    login();
  }, []);
  const hacerConsulta = async () => {
    if (!financeiroParams.dataInicio || !financeiroParams.dataFim) {
      message.warning("Selecione a data inicial e a data final");
      return;
    }

    if (!financeiroParams.situacoes || financeiroParams.situacoes.length === 0) {
      message.warning("Selecione pelo menos uma situação");
      return;
    }

    const financeiroRequestParams = {
      licId,
      filialId,
      tipoLancamento: financeiroParams.tipoLancamento,
      tipoData: financeiroParams.tipoData,
      sortBy: financeiroParams.sortBy,
      situacoes: financeiroParams.situacoes,
      dataInicio: dayjs(financeiroParams.dataInicio).format("YYYY-MM-DD"),
      dataFim: dayjs(financeiroParams.dataFim).format("YYYY-MM-DD"),
      page: financeiroParams.page,
      pageSize: financeiroParams.pageSize,
    };

    const importacaoRequestParams = sanitizeImportacaoParams(importacaoParams);
    const participantesRequestParams = { ...participantesParams };

    setLoading(true);

    try {
      const financeiroRes = await runWithAutoRelogin(hacerConsultaFinanceiroAPI, financeiroRequestParams, token);

      const importacaoRes = await runWithAutoRelogin(hacerConsultaImportacaoAPI, importacaoRequestParams, token);
      const participantesRes = await runWithAutoRelogin(hacerConsultaParticipantesAPI, participantesRequestParams, token);

      let financeiroData = Array.isArray(financeiroRes?.data) ? financeiroRes.data : [];

      if (!financeiroData.length) {
        const fallbackParams = { ...financeiroRequestParams, filialId: 1 };
        const fallbackRes = await runWithAutoRelogin(hacerConsultaFinanceiroAPI, fallbackParams, token);
        financeiroData = Array.isArray(fallbackRes?.data) ? fallbackRes.data : [];
      }

      const importacaoData = Array.isArray(importacaoRes?.data) ? importacaoRes.data : [];
      const participantesData = Array.isArray(participantesRes?.data) ? participantesRes.data : [];

      const sheets = [
        { name: "Financeiro", data: financeiroData },
        { name: "Importacao", data: importacaoData },
        { name: "Participantes", data: participantesData },
      ];

      if (sheets.some((sheet) => Array.isArray(sheet.data) && sheet.data.length > 0)) {
        generarExcelMultiHojas(sheets, "consultas_geral.xlsx");
      } else {
        message.warning("Nenhum dado retornado para exportacao");
      }

      message.success("Consultas de Financeiro, Importacao e Participantes finalizadas");
    } catch (err) {
      message.error("Erro ao consultar APIs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg,#eef2f7,#e2e8f0)",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Spin spinning={loading}>
        <div style={{ width: "min(1200px, 95vw)", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <Space size={12} wrap>
            <Button onClick={() => setFinanceiroModalOpen(true)}>Parametros do Financeiro</Button>
            <Button onClick={() => setImportacaoModalOpen(true)}>Parametros da Importacao</Button>
            <Button onClick={() => setParticipantesModalOpen(true)}>Parametros de Participantes</Button>
          </Space>

          <img src="https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg" alt="React logo" style={{ width: 72, height: 72 }} />

          <Button
            size="large"
            onClick={hacerConsulta}
            style={{
              width: "min(420px, 90vw)",
              background: "#61dafb",
              border: "none",
              color: "#20232a",
              fontWeight: 600,
            }}
          >
            Fazer consulta: Financeiro + Importacao + Participantes
          </Button>
        </div>

        <Modal
          title="Parametros API Financeiro"
          open={financeiroModalOpen}
          onCancel={() => setFinanceiroModalOpen(false)}
          onOk={() => setFinanceiroModalOpen(false)}
          width={980}
          footer={[
            <Button key="close" type="primary" onClick={() => setFinanceiroModalOpen(false)}>
              Fechar
            </Button>,
          ]}
        >
          <ApiParamsCard
            title="API Financeiro"
            fields={financeiroFields}
            values={financeiroParams}
            onChange={handleFinanceiroParamChange}
            extraHeaderContent={
              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="Licenca">
                      <Input value={licId} disabled />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Filial">
                      <Input value={filialId} disabled />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            }
          />
        </Modal>

        <Modal
          title="Parametros API Importacao"
          open={importacaoModalOpen}
          onCancel={() => setImportacaoModalOpen(false)}
          onOk={() => setImportacaoModalOpen(false)}
          width={980}
          footer={[
            <Button key="close" type="primary" onClick={() => setImportacaoModalOpen(false)}>
              Fechar
            </Button>,
          ]}
        >
          <ApiParamsCard title="API Importacao" fields={importacaoFields} values={importacaoParams} onChange={handleImportacaoParamChange} />
        </Modal>

        <Modal
          title="Parametros API Participantes"
          open={participantesModalOpen}
          onCancel={() => setParticipantesModalOpen(false)}
          onOk={() => setParticipantesModalOpen(false)}
          width={980}
          footer={[
            <Button key="close" type="primary" onClick={() => setParticipantesModalOpen(false)}>
              Fechar
            </Button>,
          ]}
        >
          <ApiParamsCard title="API Participantes" fields={participantesFields} values={participantesParams} onChange={handleParticipantesParamChange} />
        </Modal>
      </Spin>
    </div>
  );
}

export default App;
