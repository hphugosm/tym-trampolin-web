#!/usr/bin/env bash
# Compatibility stop for operators with old runbooks. Never echo parameters.
echo "Retired collector. Do not pass credentials to this command. See docs/SECURITY.md." >&2
exit 1
