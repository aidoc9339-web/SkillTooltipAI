"""Unreal Editor Python. Use validated JSON and assets under your control."""
import json
import os
import subprocess
import unreal

TAG = "SkillTooltipAI.Input.v1"


def validate(data, cli_path, node="node"):
    """Run the trusted local CLI from this distribution and return its report."""
    if not os.path.isabs(cli_path):
        raise ValueError("Use an absolute path to the local cli.js")
    result = subprocess.run(
        [node, cli_path, "run", "-"],
        input=json.dumps(data, ensure_ascii=False),
        text=True, encoding="utf-8", capture_output=True, check=False, timeout=90
    )
    if result.returncode != 0:
        raise ValueError(result.stdout or result.stderr)
    return json.loads(result.stdout)


def attach(asset, data, cli_path, replace=False, node="node"):
    """Set an editor-only tag. Save the asset explicitly to persist."""
    report = validate(data, cli_path, node)
    lib = unreal.EditorAssetLibrary
    if not replace and lib.get_metadata_tag(asset, TAG):
        raise ValueError("Metadata already present")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    if len(payload.encode("utf-8")) > 60000:
        raise ValueError("Use validate() and external JSON for large inputs")
    lib.set_metadata_tag(asset, TAG, payload)
    if retrieve(asset) != data:
        raise ValueError("Metadata round trip failed")
    unreal.log(TAG + " " + report["status"])
    return report


def retrieve(asset):
    return json.loads(unreal.EditorAssetLibrary.get_metadata_tag(asset, TAG))


def export_file(asset, path):
    data = retrieve(asset)
    with open(path, "x", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
