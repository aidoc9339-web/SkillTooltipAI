# SkillTooltipAI · Engine data exchange

저장한 입력 JSON을 사용하세요. 보고서 파일과 형식이 다릅니다. 가져오기 전과 내보낸 후에 CLI로 다시 검증하세요. 아래 어댑터는 데이터 교환용입니다. 전투 코드와 화면 캡처는 게임 프로젝트에서 연결합니다.

Start with a validated [input file](../examples/input.json). Keep a backup. These adapters translate configuration data. They do not implement combat, capture a running game or execute the analysis in the engine.

### Unity 6

Copy [SkillTooltipAI.cs](unity/SkillTooltipAI.cs) anywhere under Assets outside Editor. Open **Tools → SkillTooltipAI → Import JSON as new asset**. Edit the ScriptableObject's data field. Select the asset and use **Export selected specification**. Check integer fields after editing. Import validates the version only.

### Godot 4.4

Copy both [GDScript files](godot/) and place the input at res://SkillTooltipAI.json. Let Godot register the class. Run transfer_SkillTooltipAI.gd from the script editor via File → Run. Edit and save the new .tres resource. Set IMPORT to false and run the transfer script to write a new JSON. Set fresh paths for future transfers.

### Unreal Engine 5.9 · Python

Python Editor Script Plugin과 Editor Scripting Utilities를 사용합니다. JSON을 검증한 다음 테스트용 에셋에 편집기 메타데이터로 연결합니다. 저장 전에는 원본 파일을 수정하지 않습니다. 작업 에셋의 복사본을 사용하세요.

Enable Python Editor Script Plugin and Editor Scripting Utilities. Use a trusted local CLI from this release. The optional attach function modifies the specified asset's editor-only metadata in memory. It refuses an existing tag by default. Save the asset explicitly if you want persistence. Larger inputs should stay external and use validate only. Metadata is limited to 60000 UTF-8 bytes. No game execution required.

```python
import json, sys, unreal
root = "D:/tools/SkillTooltipAI"
sys.path.insert(0, root + "/engines/unreal")
import skilltooltipai as adapter
with open(root + "/examples/input.json", encoding="utf-8") as f:
    data = json.load(f)
report = adapter.validate(data, root + "/cli.js")
asset = unreal.load_asset("/Game/Test/MyTestAsset")
if asset:
    adapter.attach(asset, data, root + "/cli.js")
    restored = adapter.retrieve(asset)
```

### Optional Unreal C++ header

The typed C++ header is included for project integration. It has not been compiled in this release. Python editor round trips were checked in Unreal 5.9.



Add [SkillTooltipAI.h](unreal/SkillTooltipAI.h) to a C++ module. Include Core, CoreUObject, Engine, Json and JsonUtilities in PublicDependencyModuleNames in its Build.cs. Build the editor target. Include the header and pass the validated JSON string into the converter.

```cpp
FSkillTooltipAIData Model;
FString Output;
if (SkillTooltipAI::Parse(InputJson, Model))
{
    SkillTooltipAI::Write(Model, Output);
}
```

The reflected fields can be exposed to Blueprint via the host module. Validate the exported JSON in the CLI after any edits. Required fields may be defaulted by engine serializers.
