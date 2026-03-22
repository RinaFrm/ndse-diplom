function required(name, value) {
  if (value === undefined || value === null || value === "") {
    throw new Error(`Missing env: ${name}`);
  }
  return value;
}

function numberFromEnv(name, value, fallback) {
  const raw = value ?? fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`Invalid env: ${name}`);
  }
  return n;
}

module.exports = {
  http: {
    host: process.env.HTTP_HOST ?? "0.0.0.0",
    port: numberFromEnv("HTTP_PORT", process.env.HTTP_PORT, 3000)
  },
  mongo: {
    url: required("MONGO_URL", process.env.MONGO_URL)
  },
  session: {
    secret: required("SESSION_SECRET", process.env.SESSION_SECRET)
  }
};
