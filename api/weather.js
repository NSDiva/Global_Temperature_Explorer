export default async function handler(req, res) {
  // Extract the city/query from the frontend request
  const { query } = req.query;
  
  // Access the secure API key from Vercel Environment Variables
  const apiKey = process.env.WEATHERSTACK_KEY;
  
  // Make the HTTP request from the server, avoiding browser restrictions
  const url = `http://api.weatherstack.com/current?access_key=${apiKey}&query=${query}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.error) {
      return res.status(400).json(data.error);
    }
    
    // Send the successful data back to your frontend
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
}