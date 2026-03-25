import React, { useState, useEffect, useRef } from "react";
import {
  Spin,
  Input,
  InputNumber,
  Row,
  Col,
  Form,
  Button,
  Card,
  Typography,
  Select,
  DatePicker,
  message,
} from "antd";
import dayjs from "dayjs";
import { hacerConsultaAPI } from "./api";
import { generarExcel } from "./excel";
import "antd/dist/reset.css";

const { Title } = Typography;

function App() {
  const [licId, setLicId] = useState(127);
  const [filialId, setFilialId] = useState(1);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  const [tipoLancamento, setTipoLancamento] = useState("CP");
  const [tipoData, setTipoData] = useState("DataEmissao");
  const [sortBy, setSortBy] = useState("dataEmissao");
  const [situacoes, setSituacoes] = useState(["PREVISTO"]);
  const [dataInicio, setDataInicio] = useState(dayjs("2026-01-01"));
  const [dataFim, setDataFim] = useState(dayjs("2026-01-31"));

  const [loading, setLoading] = useState(false);

  const [token, setToken] = useState(localStorage.getItem("token") || null);

  const didLogin = useRef(false);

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
    if (!dataInicio || !dataFim) {
      message.warning("Selecione a data inicial e a data final");
      return;
    }

    if (!situacoes || situacoes.length === 0) {
      message.warning("Selecione pelo menos uma situação");
      return;
    }

    const params = {
      licId,
      filialId,
      tipoLancamento,
      tipoData,
      sortBy,
      situacoes,
      dataInicio: dayjs(dataInicio).format("YYYY-MM-DD"),
      dataFim: dayjs(dataFim).format("YYYY-MM-DD"),
      page,
      pageSize,
    };

    setLoading(true);

    let res = await hacerConsultaAPI(params, token);
    console.log("RES sin login", res);

    if (
      res &&
      res.error &&
      res.error === "Request failed with status code 500"
    ) {
      console.log("token expirado, refazendo login");

      // login nuevamente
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

      // repetir consulta
      res = await hacerConsultaAPI(params, loginData.token);
      console.log("RES con login", res);
    }

    if (!res.data || res.data.length === 0) {
      console.log("Datos vacíos, intentando con filialId = 1");
      params.filialId = 1;
      res = await hacerConsultaAPI(params, token);
    }

    generarExcel(res.data);
    setLoading(false);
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
        <Card
          style={{
            width: 650,
            borderRadius: 12,
            background: "#eef2f7",
            border: "none",
            boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
          }}
        >
          <Title
            level={3}
            style={{
              color: "#38bdf8",
              textAlign: "center",
              marginBottom: 30,
            }}
          >
            Consulta Financeiro
          </Title>

          <Form layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Licença">
                  <Input value={licId} disabled />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="Filial">
                  <Input value={filialId} disabled />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Tipo de lançamento">
                  <Select
                    value={tipoLancamento}
                    onChange={setTipoLancamento}
                    options={[
                      { value: "CP", label: "CP" },
                      { value: "CR", label: "CR" },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="Tipo de data">
                  <Select
                    value={tipoData}
                    onChange={setTipoData}
                    options={[
                      { value: "DataEmissao", label: "Data Emissão" },
                      { value: "DataVencimento", label: "Data Vencimiento" },
                      { value: "DataPagamento", label: "Data Pagamento" },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="Data inicial">
                  <DatePicker
                    style={{ width: "100%" }}
                    value={dataInicio}
                    onChange={setDataInicio}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="Data final">
                  <DatePicker
                    style={{ width: "100%" }}
                    value={dataFim}
                    onChange={setDataFim}
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item label="Situações">
                  <Select
                    mode="multiple"
                    value={situacoes}
                    onChange={setSituacoes}
                    options={[
                      { value: "PREVISTO", label: "PREVISTO" },
                      { value: "COMPROMISSADO", label: "COMPROMISSADO" },
                      { value: "EFETIVADO", label: "EFETIVADO" },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="Ordenar por">
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    options={[
                      { value: "dataEmissao", label: "Data Emisión" },
                      { value: "dataVencimento", label: "Data Vencimiento" },
                      { value: "dataPagamento", label: "Data Pagamento" },
                      { value: "nome", label: "Nome" },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="Página">
                      <InputNumber
                        min={1}
                        value={page}
                        onChange={setPage}
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item label="Registros por página">
                      <InputNumber
                        min={1}
                        value={pageSize}
                        onChange={setPageSize}
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col span={24} style={{ marginTop: 10 }}>
                <Button
                  size="large"
                  block
                  onClick={hacerConsulta}
                  style={{
                    background: "#61dafb",
                    border: "none",
                    color: "#20232a",
                    fontWeight: 600,
                  }}
                >
                  Fazer consulta
                </Button>
              </Col>
            </Row>
          </Form>
        </Card>
      </Spin>
    </div>
  );
}

export default App;
