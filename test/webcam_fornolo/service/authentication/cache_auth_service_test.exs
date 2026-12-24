defmodule WebcamFornolo.Service.Authentication.CacheAuthServiceTest do
  use ExUnit.Case

  alias WebcamFornolo.Service.Authentication.CacheAuthService

  @valid_password "the admin password"

  # config/runtime.exs reads the password from ADMIN_PASSWORD, which is not set when testing.
  setup do
    previous = Application.get_env(:webcam_fornolo, :admin_password)
    Application.put_env(:webcam_fornolo, :admin_password, @valid_password)
    on_exit(fn -> Application.put_env(:webcam_fornolo, :admin_password, previous) end)
  end

  test "CacheAuthService should authenticate the correct password" do
    {:ok, token} = CacheAuthService.authenticate(@valid_password)
    assert is_binary(token) == true
  end

  test "CacheAuthService should reject an invalid password" do
    assert {:error, "Invalid password"} == CacheAuthService.authenticate("invalid")
  end

  test "CacheAuthService should reject a missing password" do
    assert {:error, "Invalid password"} == CacheAuthService.authenticate(nil)
    assert {:error, "Invalid password"} == CacheAuthService.authenticate("")
  end

  test "CacheAuthService should reject everything when no password is configured" do
    Application.put_env(:webcam_fornolo, :admin_password, nil)

    assert {:error, "Invalid password"} == CacheAuthService.authenticate(nil)
    assert {:error, "Invalid password"} == CacheAuthService.authenticate("")
  end

  test "CacheAuthService should validate a correct token" do
    {:ok, token} = CacheAuthService.authenticate(@valid_password)
    assert CacheAuthService.is_valid?(token) == true
  end

  test "CacheAuthService should reject an invalid token" do
    assert CacheAuthService.is_valid?("random_token") == false
  end

  test "CacheAuthService should invalidate a correct token" do
    {:ok, token} = CacheAuthService.authenticate(@valid_password)
    assert CacheAuthService.is_valid?(token) == true
    {:ok, true} = CacheAuthService.invalidate(token)
    assert CacheAuthService.is_valid?(token) == false
  end
end
