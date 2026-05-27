const JSONBIN_API_KEY = '$2a$10$0F7HxlKNMA1ZC9RDLF7VluM7ynVctPy92sF.i.pM1TNuy8rpWSwma';
const JSONBIN_BIN_ID = '6a16d355f47d5c455c3ca101';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    const productId = req.query.product_id;
    const response = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}/latest`, {
      headers: { 'X-Master-Key': JSONBIN_API_KEY }
    });
    const data = await response.json();
    let reviews = data.record.reviews || [];
    if (productId) {
      reviews = reviews.filter(r => r.product_id == productId);
    }
    return res.status(200).json({ success: true, reviews });
  }

  if (req.method === 'POST') {
    const newReview = req.body;
    newReview.date = new Date().toISOString();

    const getResponse = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}/latest`, {
      headers: { 'X-Master-Key': JSONBIN_API_KEY }
    });
    const getData = await getResponse.json();
    const reviews = getData.record.reviews || [];
    reviews.push(newReview);

    await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': JSONBIN_API_KEY
      },
      body: JSON.stringify({ reviews })
    });

    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}
