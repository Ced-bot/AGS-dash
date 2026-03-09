const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());          // ← habilita CORS
app.use(express.json());

app.post("/service/financeiro", async (req,res)=>{

  try{

    const response = await axios({
      method:"GET",
      url:"https://app.agssolucoes.com.br/Financeiro",
      headers:{
        Authorization:req.headers.authorization,
        "Content-Type":"application/json"
      },
      data:req.body
    });

    res.json(response.data);

  }catch(err){
    res.status(err.response?.status || 500).json(
      err.response?.data || { error: err.message }
    );
  }

});

app.post("/service/alogin", async (req,res)=>{

  try{

    const response = await axios.post(
      "https://app.agssolucoes.com.br/Acesso/login",
      req.body,
      { headers:{ "Content-Type":"application/json" } }
    );

    res.json(response.data);

  }catch(err){
    console.log("ERRO API ||||:", err.response?.data);

    res.status(err.response?.status || 500).json(
      err.response?.data || { error: err.message }
    );

  }

});

app.listen(5000,()=>console.log("proxy running on 5000"));