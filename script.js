const questions = [
  {
    question: "What causes wind?",
    answers: [
      "Temperature differences",
      "Moonlight",
      "Rainbows",
      "Clouds only"
    ],
    correctAnswer: "Temperature differences"
  },
  {
    question: "Which instrument measures temperature?",
    answers: [
      "Barometer",
      "Thermometer",
      "Anemometer",
      "Hygrometer"
    ],
    correctAnswer: "Thermometer"
  },
  {
    question: "What is water falling from clouds called?",
    answers: [
      "Evaporation",
      "Condensation",
      "Precipitation",
      "Transpiration"
    ],
    correctAnswer: "Precipitation"
  },
  {
    question: "Which gas is most abundant in Earth's atmosphere?",
    answers: [
      "Oxygen",
      "Carbon dioxide",
      "Nitrogen",
      "Hydrogen"
    ],
    correctAnswer: "Nitrogen"
  },
  {
    question: "Which device measures wind speed?",
    answers: [
      "Anemometer",
      "Thermometer",
      "Barometer",
      "Hygrometer"
    ],
    correctAnswer: "Anemometer"
  }
];
let currentQuestion = 0;
let score = 0;
const questionNumberElement = document.querySelector("#question-number");
const questionElement = document.querySelector("#question");
const answersElement = document.querySelector("#answers");
const nextButton = document.querySelector("#next-btn");
const restartButton = document.querySelector("#restart-btn");
const scoreElement = document.querySelector("#score");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-btn");
const weatherResult = document.querySelector("#weather-result");

function displayQuestion() {
  const question = questions[currentQuestion];
  questionNumberElement.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
  questionElement.textContent = question.question;
  answersElement.innerHTML = "";
  nextButton.disabled = true;
  if (currentQuestion === questions.length - 1) {
    nextButton.textContent = "Show Result";
  } else {
    nextButton.textContent = "Next Question";
  }
  question.answers.forEach(function (answer) {
    const button = document.createElement("button");
    button.classList.add("answer-btn");
    button.textContent = answer;
    button.addEventListener("click", function () {
      checkAnswer(answer);
    });
    answersElement.appendChild(button);
  });
}

function checkAnswer(selectedAnswer) {
  const question = questions[currentQuestion];
  const answerButtons = document.querySelectorAll(".answer-btn");
  answerButtons.forEach(function (button) {
    button.disabled = true;
    if (button.textContent === question.correctAnswer) {
      button.classList.add("correct");
    }
    if (button.textContent === selectedAnswer && selectedAnswer !== question.correctAnswer) {
      button.classList.add("wrong");
    }
  });
  if (selectedAnswer === question.correctAnswer) {
    score++;
  }
  scoreElement.textContent = `Score: ${score}`;
  nextButton.disabled = false;
}

function showResult() {
  questionNumberElement.textContent = "Quiz Complete";
  questionElement.textContent = `You scored ${score} out of ${questions.length}!`;
  answersElement.innerHTML = "";
  nextButton.style.display = "none";
}

async function getWeather(city) {
  weatherResult.innerHTML = "<p>Loading weather data...</p>";
  try {
    const locationResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    if (!locationResponse.ok) {
      throw new Error("Location request failed");
    }
    const locationData = await locationResponse.json();
    if (!locationData.results || locationData.results.length === 0) {
      weatherResult.innerHTML = "<p>City not found. Try another city.</p>";
      return;
    }
    const location = locationData.results[0];
    const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`);
    if (!weatherResponse.ok) {
      throw new Error("Weather request failed");
    }
    const weatherData = await weatherResponse.json();
    displayWeather(location, weatherData);
  } catch (error) {
    weatherResult.innerHTML = "<p>Unable to fetch weather data. Please try again.</p>";
    console.error(error);
  }
}

function displayWeather(location, weatherData) {
  const current = weatherData.current;
  const condition = getWeatherDescription(current.weather_code);
  weatherResult.innerHTML = `
        <h3>${location.name}, ${location.country}</h3>
        <p>Condition: ${condition}</p>
        <p>Temperature: ${current.temperature_2m}°C</p>
        <p>Feels Like: ${current.apparent_temperature}°C</p>
        <p>Humidity: ${current.relative_humidity_2m}%</p>
        <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
    `;
}

function getWeatherDescription(code) {
  if (code === 0) {
    return "Clear sky ☀️";
  }
  if (code === 1 || code === 2 || code === 3) {
    return "Partly cloudy ⛅";
  }
  if (code === 45 || code === 48) {
    return "Foggy 🌫️";
  }
  if (code >= 51 && code <= 57) {
    return "Drizzle 🌦️";
  }
  if (code >= 61 && code <= 67) {
    return "Rain 🌧️";
  }
  if (code >= 71 && code <= 77) {
    return "Snow ❄️";
  }
  if (code >= 80 && code <= 82) {
    return "Rain showers 🌦️";
  }
  if (code >= 95 && code <= 99) {
    return "Thunderstorm ⛈️";
  }
  return "Unknown weather";
}

nextButton.addEventListener("click", function () {
  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    displayQuestion();
  } else {
    showResult();
  }
});

restartButton.addEventListener("click", function () {
  currentQuestion = 0;
  score = 0;
  nextButton.style.display = "block";
  nextButton.disabled = true;
  scoreElement.textContent = "Score: 0";
  displayQuestion();
});

searchButton.addEventListener("click", function () {
  const city = cityInput.value.trim();
  if (city === "") {
    return;
  }
  getWeather(city);
});

cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchButton.click();
  }
});

nextButton.disabled = true;
displayQuestion();