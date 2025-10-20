import express, { Request, Response } from 'express';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;


function formatarData(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

app.get('/previsao/completa', async (req: Request, res: Response) => {
  try {
  
    const hoje = new Date();


    const primeiroDia = new Date();
    primeiroDia.setDate(hoje.getDate() + 1);


    const segundoDia = new Date();
    segundoDia.setDate(hoje.getDate() + 2);


    const terceiroDia = new Date();
    terceiroDia.setDate(hoje.getDate() + 3);


    const diasParaBuscar = [
      formatarData(primeiroDia),
      formatarData(segundoDia),
      formatarData(terceiroDia),
    ];

    const apiKey = process.env.OPENWEATHER_API_KEY;
    const cidadeLat = -23.5505;
    const cidadeLon = -46.6333;
    
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${cidadeLat}&lon=${cidadeLon}&appid=${apiKey}&units=metric&lang=pt_br`;

    const response = await axios.get(url);
    const todasAsPrevisoes = response.data.list;

    const relatorioFinal = [];


    for (const dataAlvo of diasParaBuscar) {
      const previsaoDoDia = todasAsPrevisoes.find((previsao: any) => {
        return previsao.dt_txt.startsWith(dataAlvo);
      });

      if (previsaoDoDia) {
        relatorioFinal.push({
          dia: dataAlvo,
          data: previsaoDoDia.dt_txt,
          temperatura: Math.round(previsaoDoDia.main.temp),
          condicao: previsaoDoDia.weather[0].description,
          umidade: previsaoDoDia.main.humidity,
          icone: previsaoDoDia.weather[0].icon,
        });
      }
    }

    res.status(200).json(relatorioFinal);

  } catch (error) {
    console.error('Erro ao obter a previsão do tempo:', error);
    res.status(500).json({ error: 'Erro ao obter a previsão do tempo' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});