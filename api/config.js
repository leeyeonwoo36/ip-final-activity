// 휴대폰 실시간 참여용 Firebase 웹 설정을 내려준다(공개돼도 되는 값).
// 환경 변수 FIREBASE_CONFIG 에 Firebase 콘솔의 웹 앱 설정 객체를 JSON으로 넣는다.
module.exports = (req, res) => {
  let firebase = null;
  try { firebase = process.env.FIREBASE_CONFIG ? JSON.parse(process.env.FIREBASE_CONFIG) : null; } catch (_) { firebase = null; }
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ firebase });
};
