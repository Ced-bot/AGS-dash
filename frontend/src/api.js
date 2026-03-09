export const hacerConsultaAPI = async (params, token) => {

  const res = await fetch("https://vwapi.xmachina.com.br:5100/api/financeiro",{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Authorization":`Bearer ${token}`
    },
    body: JSON.stringify(params)
  });

  return await res.json();
};