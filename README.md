# WebcamFornolo ![Elixir CI](https://github.com/simoexpo/WebcamFornolo/actions/workflows/elixir.yml/badge.svg?branch=master) [![Coverage Status](https://coveralls.io/repos/github/simoexpo/WebcamFornolo/badge.svg?branch=master)](https://coveralls.io/github/simoexpo/WebcamFornolo?branch=master) [![codebeat badge](https://codebeat.co/badges/1ea8a9a2-50f1-460a-8728-7ba9a09563d8)](https://codebeat.co/projects/github-com-simoexpo-webcamfornolo-master)

Webcam e meteo in diretta da Fornolo (Bedonia, PR): [webcamfornolo.org](https://webcamfornolo.org).

## How it works

- **Backend**: Elixir (Plug + Bandit), Postgres through Ecto, deployed on Fly.io from `master` by GitHub Actions.
- **Webcams**: two Raspberry Pi post their frames to `POST /api/webcam/:id`; the image is stamped with place, temperature and time, then stored on S3.
- **Weather**: read from a Netatmo station (`GET /api/weather`), cached for 5 minutes.
- **Frontend**: plain HTML, CSS and ES modules in `priv/static`, no build step. Forecast, wind and sun times come from Open-Meteo in the browser.

## Development

Requires Elixir 1.20 / OTP 29, Postgres and ImageMagick.

```sh
docker run -d --name webcamfornolo-pg -e POSTGRES_USER=user -e POSTGRES_PASSWORD=pass -p 5432:5432 postgres:17
mix deps.get
mix ecto.setup
mix run --no-halt        # http://localhost:4000
MIX_ENV=test mix ecto.setup && mix test
```

Secrets (Netatmo, S3, webcam SSH) are read from environment variables, see `config/runtime.exs`.
