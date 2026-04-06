import React, { useState, useEffect, useRef } from "react";
import { Spin, Input, Row, Col, Form, Button, Modal, Space, message } from "antd";
import dayjs from "dayjs";
import { hacerConsultaFinanceiroAPI, hacerConsultaImportacaoAPI, hacerConsultaParticipantesAPI } from "./api";
import { generarExcel } from "./excel";
import ApiParamsCard from "./components/ApiParamsCard";
import { financeiroFields, financeiroInitialParams } from "./configs/financeiroConfig";
import { importacaoFields, importacaoInitialParams } from "./configs/importacaoConfig";
import { participantesFields, participantesInitialParams } from "./configs/participantesConfig";
import "antd/dist/reset.css";

function App() {
  const [licId, setLicId] = useState(127);
  const [filialId, setFilialId] = useState(1);
  const [financeiroParamsCp, setFinanceiroParamsCp] = useState({ ...financeiroInitialParams, tipoLancamento: "CP" });
  const [financeiroParamsCr, setFinanceiroParamsCr] = useState({ ...financeiroInitialParams, tipoLancamento: "CR" });
  const [importacaoParams, setImportacaoParams] = useState(importacaoInitialParams);
  const [participantesParams, setParticipantesParams] = useState(participantesInitialParams);
  const [financeiroModalCpOpen, setFinanceiroModalCpOpen] = useState(false);
  const [financeiroModalCrOpen, setFinanceiroModalCrOpen] = useState(false);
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

  const handleFinanceiroCpParamChange = (key, value) => {
    setFinanceiroParamsCp((prev) => ({ ...prev, [key]: value }));
  };

  const handleFinanceiroCrParamChange = (key, value) => {
    setFinanceiroParamsCr((prev) => ({ ...prev, [key]: value }));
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
    if (!financeiroParamsCp.dataInicio || !financeiroParamsCp.dataFim || !financeiroParamsCr.dataInicio || !financeiroParamsCr.dataFim) {
      message.warning("Selecione a data inicial e a data final");
      return;
    }

    if (!financeiroParamsCp.situacoes || financeiroParamsCp.situacoes.length === 0 || !financeiroParamsCr.situacoes || financeiroParamsCr.situacoes.length === 0) {
      message.warning("Selecione pelo menos uma situação");
      return;
    }

    const financeiroBaseParamsCp = {
      licId,
      filialId,
      tipoData: financeiroParamsCp.tipoData,
      sortBy: financeiroParamsCp.sortBy,
      situacoes: financeiroParamsCp.situacoes,
      dataInicio: dayjs(financeiroParamsCp.dataInicio).format("YYYY-MM-DD"),
      dataFim: dayjs(financeiroParamsCp.dataFim).format("YYYY-MM-DD"),
      page: financeiroParamsCp.page,
      pageSize: financeiroParamsCp.pageSize,
    };

    const financeiroBaseParamsCr = {
      licId,
      filialId,
      tipoData: financeiroParamsCr.tipoData,
      sortBy: financeiroParamsCr.sortBy,
      situacoes: financeiroParamsCr.situacoes,
      dataInicio: dayjs(financeiroParamsCr.dataInicio).format("YYYY-MM-DD"),
      dataFim: dayjs(financeiroParamsCr.dataFim).format("YYYY-MM-DD"),
      page: financeiroParamsCr.page,
      pageSize: financeiroParamsCr.pageSize,
    };

    const financeiroParamsCpRequest = { ...financeiroBaseParamsCp, tipoLancamento: "CP" };
    const financeiroParamsCrRequest = { ...financeiroBaseParamsCr, tipoLancamento: "CR" };

    const importacaoRequestParams = sanitizeImportacaoParams(importacaoParams);
    const participantesRequestParams = { ...participantesParams };

    setLoading(true);

    try {
      const financeiroResCp = await runWithAutoRelogin(hacerConsultaFinanceiroAPI, financeiroParamsCpRequest, token);
      const financeiroResCr = await runWithAutoRelogin(hacerConsultaFinanceiroAPI, financeiroParamsCrRequest, token);

      const importacaoRes = await runWithAutoRelogin(hacerConsultaImportacaoAPI, importacaoRequestParams, token);
      const participantesRes = await runWithAutoRelogin(hacerConsultaParticipantesAPI, participantesRequestParams, token);

      let financeiroDataCp = Array.isArray(financeiroResCp?.data) ? financeiroResCp.data : [];

      if (!financeiroDataCp.length) {
        const fallbackParams = { ...financeiroParamsCpRequest, filialId: 1 };
        const fallbackRes = await runWithAutoRelogin(hacerConsultaFinanceiroAPI, fallbackParams, token);
        financeiroDataCp = Array.isArray(fallbackRes?.data) ? fallbackRes.data : [];
      }

      const financeiroDataCr = Array.isArray(financeiroResCr?.data) ? financeiroResCr.data : [];
      const importacaoData = Array.isArray(importacaoRes?.data) ? importacaoRes.data : [];
      const participantesData = Array.isArray(participantesRes?.data) ? participantesRes.data : [];

      if (financeiroDataCp.length > 0) {
        generarExcel(financeiroDataCp, {
          fileName: "financeiro_CP.xlsx",
          sheetName: "Financeiro CP",
        });
      }

      if (financeiroDataCr.length > 0) {
        generarExcel(financeiroDataCr, {
          fileName: "financeiro_CR.xlsx",
          sheetName: "Financeiro CR",
        });
      }

      if (importacaoData.length > 0) {
        generarExcel(importacaoData, {
          fileName: "importacao.xlsx",
          sheetName: "Importacao",
        });
      }

      if (participantesData.length > 0) {
        generarExcel(participantesData, {
          fileName: "participantes.xlsx",
          sheetName: "Participantes",
        });
      }

      if (!financeiroDataCp.length && !financeiroDataCr.length && !importacaoData.length && !participantesData.length) {
        message.warning("Nenhum dado retornado para exportacao");
      }

      message.success("Consultas finalizadas: 4 arquivos foram gerados");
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
            <Button onClick={() => setFinanceiroModalCpOpen(true)}>Parametros do Financeiro (CP)</Button>
            <Button onClick={() => setFinanceiroModalCrOpen(true)}>Parametros do Financeiro (CR)</Button>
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
            Fazer consulta (4 arquivos)
          </Button>
        </div>

        <Modal
          title="Parametros API Financeiro (CP)"
          open={financeiroModalCpOpen}
          onCancel={() => setFinanceiroModalCpOpen(false)}
          onOk={() => setFinanceiroModalCpOpen(false)}
          width={980}
          footer={[
            <Button key="close" type="primary" onClick={() => setFinanceiroModalCpOpen(false)}>
              Fechar
            </Button>,
          ]}
        >
          <ApiParamsCard
            title="API Financeiro CP"
            fields={financeiroFields}
            values={financeiroParamsCp}
            onChange={handleFinanceiroCpParamChange}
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
          title="Parametros API Financeiro (CR)"
          open={financeiroModalCrOpen}
          onCancel={() => setFinanceiroModalCrOpen(false)}
          onOk={() => setFinanceiroModalCrOpen(false)}
          width={980}
          footer={[
            <Button key="close" type="primary" onClick={() => setFinanceiroModalCrOpen(false)}>
              Fechar
            </Button>,
          ]}
        >
          <ApiParamsCard
            title="API Financeiro CR"
            fields={financeiroFields}
            values={financeiroParamsCr}
            onChange={handleFinanceiroCrParamChange}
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
