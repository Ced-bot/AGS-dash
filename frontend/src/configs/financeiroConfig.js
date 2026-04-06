import dayjs from "dayjs";

export const financeiroInitialParams = {
  tipoLancamento: "CP",
  tipoData: "DataEmissao",
  sortBy: "dataEmissao",
  situacoes: ["PREVISTO"],
  dataInicio: dayjs("2026-01-01"),
  dataFim: dayjs("2026-01-31"),
  page: 1,
  pageSize: 100,
};

export const financeiroFields = [
  {
    key: "tipoLancamento",
    label: "Tipo de lancamento",
    type: "select",
    options: [
      { value: "CP", label: "CP" },
      { value: "CR", label: "CR" },
    ],
  },
  {
    key: "tipoData",
    label: "Tipo de data",
    type: "select",
    options: [
      { value: "DataEmissao", label: "Data Emissao" },
      { value: "DataVencimento", label: "Data Vencimento" },
      { value: "DataPagamento", label: "Data Pagamento" },
    ],
  },
  {
    key: "sortBy",
    label: "Ordenar por",
    type: "select",
    options: [
      { value: "dataEmissao", label: "Data Emissao" },
      { value: "dataVencimento", label: "Data Vencimento" },
      { value: "dataPagamento", label: "Data Pagamento" },
      { value: "nome", label: "Nome" },
    ],
  },
  {
    key: "situacoes",
    label: "Situacoes",
    type: "multiselect",
    options: [
      { value: "PREVISTO", label: "PREVISTO" },
      { value: "COMPROMISSADO", label: "COMPROMISSADO" },
      { value: "EFETIVADO", label: "EFETIVADO" },
    ],
  },
  { key: "dataInicio", label: "Data inicial", type: "date" },
  { key: "dataFim", label: "Data final", type: "date" },
  { key: "page", label: "Pagina", type: "number", min: 1 },
  { key: "pageSize", label: "Registros por pagina", type: "number", min: 1 },
];
