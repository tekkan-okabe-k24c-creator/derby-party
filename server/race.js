// レース計算ロジックをサーバー側へ移すための開発用ファイル。
// 現在の試作版ではレース計算は public/game.js 内で行っています。
// オンライン対戦実装時には、サーバー側で結果を確定させます。
function calculateRaceResult(horses) {
  return [...horses].map((horse) => ({
    ...horse,
    score: horse.speed * 0.3 + horse.stamina * 0.18 +
      horse.accel * 0.18 + horse.form * 0.22 +
      (Math.random() - 0.5) * 22
  })).sort((a, b) => b.score - a.score);
}
module.exports = { calculateRaceResult };
