import Config

# General application configuration
config :webcam_fornolo,
  ecto_repos: [WebcamFornolo.Dal.Db.Repo]

# Configures Elixir's Logger
config :logger, :console,
  format: "$time $metadata[$level] $message\n",
  metadata: [:request_id]

# Time zone data (for Europe/Rome) and the HTTP client used to talk to S3
config :elixir, :time_zone_database, Tz.TimeZoneDatabase
config :ex_aws, http_client: ExAws.Request.Req

# Cache
config :webcam_fornolo,
  app_cache: :webcam_fornolo_cache,
  auth_cache: :auth_cache

# config :phoenix, :json_library, Jason

# Import environment specific config. This must remain at the bottom
# of this file so it overrides the configuration defined above.
import_config "#{config_env()}.exs"
