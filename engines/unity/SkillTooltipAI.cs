using System;
using UnityEngine;
#if UNITY_EDITOR
using UnityEditor;
using System.IO;
#endif

[CreateAssetMenu(menuName = "SkillTooltipAI/Data")]
public class SkillTooltipAI : ScriptableObject
{
    [Serializable] public class SkillsItem {
        public string id;
        public string name;
        public double damage;
        public double mana;
        public double cooldownMs;
        public double hits;
    }
    [Serializable] public class TranslationsItem {
        public string skill;
        public string locale;
        public string label;
        public string template;
        public string displayed;
    }
    [Serializable] public class Data {
        public double version;
        public double maxWidth;
        public SkillsItem[] skills;
        public TranslationsItem[] translations;
    }
    public Data data;
    public string ToJson() => JsonUtility.ToJson(data, true);

    public static Data Parse(string json) {
        Data lab = JsonUtility.FromJson<Data>(json);
        if (lab == null || lab.version != 1)
            throw new ArgumentException("Expected a v1 SkillTooltipAI input");
        return lab;
    }

#if UNITY_EDITOR
    [MenuItem("Tools/SkillTooltipAI/Import JSON as new asset")]
    public static void Import() {
        string path = EditorUtility.OpenFilePanel("Select validated specification", "", "json");
        if (path.Length == 0) return;
        Data parsed = Parse(File.ReadAllText(path));
        var asset = CreateInstance<SkillTooltipAI>();
        asset.data = parsed;
        AssetDatabase.CreateAsset(asset, AssetDatabase.GenerateUniqueAssetPath("Assets/SkillTooltipAI.asset"));
        AssetDatabase.SaveAssets();
        Selection.activeObject = asset;
    }
    [MenuItem("Tools/SkillTooltipAI/Export selected specification")]
    public static void Export() {
        var asset = Selection.activeObject as SkillTooltipAI;
        if (!asset) throw new ArgumentException("Select a SkillTooltipAI asset");
        string path = EditorUtility.SaveFilePanel("Export specification", "", "spec", "json");
        if (path.Length > 0) File.WriteAllText(path, asset.ToJson());
    }
#endif
}
