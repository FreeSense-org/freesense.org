#!/usr/bin/env bash
set -euo pipefail

if (($# != 1)); then
  echo "usage: verify-release-feeds.sh WEBSITE_BASE_URL" >&2
  exit 2
fi

website=${1%/}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

for channel in stable devel; do
  canonical="https://pkg.freesense.org/v1/releases/${channel}.json"
  public="${website}/releases/${channel}.json?verify=${GITHUB_RUN_ID:-local}-${channel}"
  canonical_status=$(curl --silent --show-error --location --max-time 30 \
    --output "${work}/${channel}.canonical.json" --write-out '%{http_code}' "${canonical}")
  public_status=$(curl --silent --show-error --location --max-time 30 \
    --dump-header "${work}/${channel}.headers" \
    --output "${work}/${channel}.public.json" --write-out '%{http_code}' "${public}")

  case "${canonical_status}:${public_status}" in
    200:200)
      jq -e --arg channel "${channel}" \
        '((.schema_version == "freesense.download/v1") or
          ((.schema_version == "freesense.download/v2" or
            .schema_version == "freesense.download/v3") and
           ((([.artifacts[] | [.kind, .filesystem, .format]] | sort) as $artifacts |
             ([
               ["cloud", "ufs", "qcow2"],
               ["cloud", "ufs", "raw"],
               ["installer", null, "iso"]
             ] | sort) as $ufs_artifacts |
             ([
               ["cloud", "zfs", "qcow2"],
               ["cloud", "zfs", "raw"]
             ] | sort) as $zfs_artifacts |
             ($artifacts == $ufs_artifacts or
              $artifacts == ($ufs_artifacts + $zfs_artifacts | sort))))) or
          (.schema_version == "freesense.download/v4" and
           (.artifacts | length) > 0 and .artifacts[0].kind == "installer" and
           ([.artifacts[] | select(.kind == "appliance") |
             (.platform == "arm64-rpi4b" or .platform == "arm64-rpi5-d0")] | all))) and
         (.channel == $channel)' \
        "${work}/${channel}.canonical.json" >/dev/null || {
          echo "${channel} canonical document has an invalid schema or channel" >&2
          exit 1
        }
      diff <(jq -S . "${work}/${channel}.canonical.json") \
        <(jq -S . "${work}/${channel}.public.json") || {
          echo "${channel} website response differs from the canonical document" >&2
          exit 1
        }
      ;;
    404:404)
      jq -e --arg channel "${channel}" \
        '.error == ($channel + " release is not published")' \
        "${work}/${channel}.public.json" >/dev/null || {
        echo "${channel} website 404 is not the release Function response" >&2
        exit 1
      }
      ;;
    *)
      echo "${channel} release mismatch: canonical=${canonical_status}, website=${public_status}" >&2
      exit 1
      ;;
  esac
done

# FreeSense 2.0 Development: /releases/2.0-devel.json passes on the builder's pointer unchanged.
canonical="https://downloads.freesense.org/v2/releases/devel/latest.json"
public="${website}/releases/2.0-devel.json?verify=${GITHUB_RUN_ID:-local}-v2"
canonical_status=$(curl --silent --show-error --location --max-time 30 \
  --output "${work}/v2.canonical.json" --write-out '%{http_code}' "${canonical}")
public_status=$(curl --silent --show-error --location --max-time 30 \
  --output "${work}/v2.public.json" --write-out '%{http_code}' "${public}")
case "${canonical_status}:${public_status}" in
  200:200)
    jq -e '.schema == "freesense.v2-latest/v1" and .files[0].kind == "installer"' \
      "${work}/v2.canonical.json" >/dev/null || {
        echo "2.0 canonical pointer has an invalid schema" >&2
        exit 1
      }
    diff <(jq -S . "${work}/v2.canonical.json") <(jq -S . "${work}/v2.public.json") || {
      echo "2.0 website response differs from the canonical pointer" >&2
      exit 1
    }
    ;;
  404:404)
    jq -e '.error == "2.0 development build is not published"' "${work}/v2.public.json" >/dev/null || {
      echo "2.0 website 404 is not the release Function response" >&2
      exit 1
    }
    ;;
  *)
    echo "2.0 release mismatch: canonical=${canonical_status}, website=${public_status}" >&2
    exit 1
    ;;
esac
