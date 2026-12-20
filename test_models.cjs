const { GoogleGenerativeAI } = require("@google/generative-ai");

async function run() {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyC3Y6uXALnqfUubEvkD8vTgQZIqAA8CRJY`);
  const data = await response.json();
  if (data.models) {
    console.log(data.models.map(m => m.name));
  } else {
    console.log(data);
  }
}
run();
