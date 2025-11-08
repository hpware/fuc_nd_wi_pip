if (process.env.CWA_API_KEY === undefined) {
  throw new Error("ERR_NEED_API_KEY");
}

if (process.env.MOENV_API_KEY === undefined) {
  throw new Error("ERR_NEED_API_KEY");
}

async function getMOENVData() {
  const req = await fetch(
    `https://data.moenv.gov.tw/api/v2/AQX_P_432?api_key=${process.env.MOENV_API_KEY!}`,
  );
  const res = await req.json();
  return res;
}

async function getCWAData() {
  const req = await fetch(
    `https://opendata.cwa.gov.tw/api/v1/rest/datastore/O-A0001-001?Authorization=${process.env.CWA_API_KEY}`,
  );
  const res = await req.json();
  return res;
}

Bun.serve({
  port: 3000,
  routes: {
    "/": new Response("This server is online"),
    "/moenv": async () => {
      const data: any = await getMOENVData();
      data.records.forEach((i: any) => {
        if (i.sitename === "士林") console.log(i["pm2.5"]);

        if (i.sitename === "臺南") console.log(i["pm2.5"]);
      });
      const dataReturn: {
        ok: {
          id: number;
          name: string;
          aqi: number;
          co: number;
          o3: number;
          status: string;
        }[];
        notok: {
          id: number;
          name: string;
          aqi: number;
          co: number;
          o3: number;
          status: string;
        }[];
      } = {
        ok: [],
        notok: [],
      };
      data?.records.forEach((i: any, index: number) => {
        if (i.status !== "對敏感族群不健康") {
          dataReturn.ok.push({
            id: index,
            name: i.sitename,
            aqi: Number(i.aqi),
            co: Number(i.co),
            o3: Number(i.o3),
            status: i.status,
          });
          return;
        }
        dataReturn.notok.push({
          id: index,
          name: i.sitename,
          aqi: Number(i.aqi),
          co: Number(i.co),
          o3: Number(i.o3),
          status: i.status,
        });
      });
      return Response.json(dataReturn);
    },
    "/cwa": async () => {
      const data: any = await getCWAData();
      data.records.Station.map((i: any, index: number) => {
        if (i.StationName === "石牌") console.log(i.WeatherElement.AirTemperature);
      })
      return Response.json(data);
    },
  },
});
