// サイズ区分関数
function getSizeClass(size) {
  if (size <= 60) return 60;
  if (size <= 80) return 80;
  if (size <= 100) return 100;
  if (size <= 140) return 140;
  if (size <= 160) return 160;
  if (size <= 170) return 170;
  return "サイズオーバー";
}

export async function calculateRate({ from, to, weight, size }) {
  // ① 距離マスター読み込み
  const distText = await fetch("/seino_distance_master.csv").then((res) =>
    res.text()
  );
  const distRows = distText.trim().split("\n").map((line) => line.split(","));
  const distData = distRows.slice(1);

  let distance = null;

  for (const row of distData) {
    const [pref, city, dist] = row;
    if (city === to) {
      distance = Number(dist);
      break;
    }
  }

  if (!distance) {
    return {
      from,
      to,
      weight,
      size,
      results: [
        {
          carrier: "西濃運輸",
          price: "距離データなし",
        },
      ],
    };
  }

  // ⭐⭐⭐ ここにサイズ区分チェックを入れる ⭐⭐⭐
  const sizeClass = getSizeClass(size);

  if (sizeClass === "サイズオーバー") {
    return {
      from,
      to,
      weight,
      size,
      sizeClass,
      results: [
        {
          carrier: "西濃運輸",
          price: "サイズオーバー",
        },
      ],
    };
  }

  // ② 重量レート表読み込み（ここから先は今まで通り）
  const rateText = await fetch("/seino_weight_rate.csv").then((res) =>
    res.text()
  );
  const rateRows = rateText.trim().split("\n").map((line) => line.split(","));

  const header = rateRows[0];
  const rateData = rateRows.slice(1);

  // ③ 重量区分の行を探す
  let row = null;
  for (const r of rateData) {
    const w = Number(r[0]);
    if (weight <= w) {
      row = r;
      break;
    }
  }

  if (!row) {
    return {
      from,
      to,
      weight,
      size,
      results: [
        {
          carrier: "西濃運輸",
          price: "重量オーバー",
        },
      ],
    };
  }

  // ④ 距離に最も近い距離区分の列を探す
  let colIndex = -1;
  for (let i = 1; i < header.length; i++) {
    const km = Number(header[i].replace("km", ""));
    if (distance <= km) {
      colIndex = i;
      break;
    }
  }

  if (colIndex === -1) {
    return {
      from,
      to,
      weight,
      size,
      results: [
        {
          carrier: "西濃運輸",
          price: "距離オーバー",
        },
      ],
    };
  }

  // ⑤ 運賃取得
  const price = Number(row[colIndex]);

  return {
    from,
    to,
    weight,
    size,
    sizeClass,
    results: [
      {
        carrier: "西濃運輸",
        price,
      },
    ],
  };
}