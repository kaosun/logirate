import { useState, useEffect } from "react";
import { calculateRate } from "./logic/calc";

export default function Home() {
  const [prefList, setPrefList] = useState([]);
  const [cityList, setCityList] = useState([]);

  const [pref, setPref] = useState("");
  const [city, setCity] = useState("");

  const [weight, setWeight] = useState("");
  const [size, setSize] = useState("");
  const [result, setResult] = useState(null);

  // CSV 読み込み → 県と市を抽出
  useEffect(() => {
    fetch("/seino_distance_master.csv")
      .then((res) => res.text())
      .then((text) => {
        const rows = text.trim().split("\n").map((line) => line.split(","));
        const data = rows.slice(1);

        // 県一覧
        const prefs = [...new Set(data.map((row) => row[0]))];
        setPrefList(prefs);

        // 全データ保持（後でフィルタ用）
        window._distanceData = data;
      });
  }, []);

  // 県を選んだら市をフィルタ
  const handlePrefChange = (value) => {
    setPref(value);
    setCity("");

    const filteredCities = window._distanceData
      .filter((row) => row[0] === value)
      .map((row) => row[1]);

    setCityList(filteredCities);
  };

  const handleCalculate = async () => {
    const result = await calculateRate({
      from: "福岡",
      to: city,
      weight,
      size,
    });
    setResult(result);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>運賃計算</h2>

      <div>
        <label>発地：</label>
        <span>福岡</span>
      </div>

      {/* 県選択 */}
      <div>
        <label>着地（県）：</label>
        <select value={pref} onChange={(e) => handlePrefChange(e.target.value)}>
          <option value="">選択してください</option>
          {prefList.map((p, i) => (
            <option key={i} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* 市選択 */}
      <div>
        <label>着地（市）：</label>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">選択してください</option>
          {cityList.map((c, i) => (
            <option key={i} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>重量(kg)：</label>
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />
      </div>
      
      <div>
        <label>サイズ（cm・三辺合計）：</label>
        <input
          type="number"
          value={size}
          onChange={(e) => setSize(e.target.value)}
        />
      </div>
      
      <button onClick={handleCalculate}>計算する</button>

      {result && (
        <div style={{ marginTop: "20px" }}>
          <h3>計算結果</h3>
          {result.results.map((r, i) => (
            <div key={i}>
              {r.carrier}：{r.price}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}