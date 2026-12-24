defmodule WebcamFornolo.Util.DateTimeUtil do
  @timezone "Europe/Rome"

  @weekdays ~w(Lun Mar Mer Gio Ven Sab Dom)
  @months ~w(Gen Feb Mar Apr Mag Giu Lug Ago Set Ott Nov Dic)

  @spec now() :: DateTime.t()
  def now(), do: DateTime.utc_now()

  @spec to_local(DateTime.t()) :: DateTime.t()
  def to_local(date_time = %DateTime{}), do: DateTime.shift_zone!(date_time, @timezone)

  @spec current_year() :: integer()
  def current_year(), do: now() |> Map.get(:year)

  @spec from_utc(integer(), atom()) :: DateTime.t()
  def from_utc(utc, unit \\ :second), do: DateTime.from_unix!(utc, unit)

  @doc """
  Formats a date the Italian way, e.g. "Mer 23 Dic 2026 14:17:36".
  """
  @spec format_it(DateTime.t()) :: String.t()
  def format_it(date_time = %DateTime{}) do
    weekday = Enum.at(@weekdays, Date.day_of_week(date_time) - 1)
    month = Enum.at(@months, date_time.month - 1)
    "#{weekday} #{Calendar.strftime(date_time, "%d")} #{month} #{Calendar.strftime(date_time, "%Y %H:%M:%S")}"
  end
end
