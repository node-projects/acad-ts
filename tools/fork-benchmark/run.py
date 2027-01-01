"""Run with python tools/fork-benchmark/run.py PATH_TO_BARE_FORK_MIRROR."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import tempfile

here = Path(__file__).resolve().parent
repo = here.parents[1] / "ACadSharp"
mirror = Path(sys.argv[1]).resolve()
variants = {
    "base": None,
    "dxf": "766920ecbb370b07b3111490e2c0f8a48e642a36",
    "spline": "424e62cb18e81d41290e83a34849ad74881f6be5",
}


def build(root, commit):
    src = root / "src" / "ACadSharp"
    shutil.copytree(repo / "src" / "ACadSharp", src, ignore=shutil.ignore_patterns("obj", "bin"))
    shutil.copy(here / "Benchmark.cs", src)
    project = src / "ACadSharp.csproj"
    project.write_text(project.read_text(encoding="utf-8-sig")
                       .replace("..\\CSUtilities", str(repo / "src" / "CSUtilities"))
                       .replace("</Project>", "<PropertyGroup><OutputType>Exe</OutputType></PropertyGroup></Project>"),
                       encoding="utf-8")
    if commit:
        patch = subprocess.check_output(["git", "--git-dir", mirror, "show", "-U1", "--format=", commit, "--", "src/ACadSharp"])
        subprocess.run(["git", "apply", "--ignore-whitespace", "--whitespace=nowarn", "-"],
                       cwd=root, input=patch, check=True)
    subprocess.run(["dotnet", "build", "-c", "Release", "-p:TargetFrameworks=net9.0", "-p:LangVersion=latest",
                    "-p:GeneratePackageOnBuild=false", "-p:SignAssembly=false", "-clp:ErrorsOnly"],
                   cwd=src, check=True)


with tempfile.TemporaryDirectory() as tmp:
    for name, commit in variants.items():
        build(Path(tmp) / name, commit)
    for name in variants:
        root = Path(tmp) / name
        print(name, flush=True)
        subprocess.run(["dotnet", root / "src/ACadSharp/bin/Release/net9.0/ACadSharp.dll",
                        repo / "samples/sample_AC1024_ascii.dxf"], cwd=root,
                       env=dict(os.environ, DOTNET_TieredCompilation="0"), check=True)
        if name != "base":
            data = (root / (name + ".bin")).read_bytes()
            baseline = (Path(tmp) / "base" / (name + ".bin")).read_bytes()
            print(len(data), "bytes, identical:", data == baseline)
            if data != baseline:
                for a, b in zip(baseline.splitlines(), data.splitlines()):
                    if a != b:
                        print("First differing line", a[:80], b[:80])
                        break
