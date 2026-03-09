export const hacerConsultaAPI = async (params, token) => {

  const res = await fetch("http://localhost:5000/service/financeiro",{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Authorization":`Bearer ${token}`
    },
    body: JSON.stringify(params)
  });

  return await res.json();
};