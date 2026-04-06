const postToProxy = async (path, params, token) => {
  const res = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  });

  return await res.json();
};

export const hacerConsultaFinanceiroAPI = async (params, token) => {
  return postToProxy("/ags/financeiro", params, token);
};

export const hacerConsultaImportacaoAPI = async (params, token) => {
  return postToProxy("/ags/importacao", params, token);
};

export const hacerConsultaParticipantesAPI = async (params, token) => {
  return postToProxy("/ags/participantes", params, token);
};

export const hacerConsultaAPI = hacerConsultaFinanceiroAPI;
