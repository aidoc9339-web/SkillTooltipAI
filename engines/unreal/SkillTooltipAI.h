#pragma once

#include "CoreMinimal.h"
#include "JsonObjectConverter.h"
#include "SkillTooltipAI.generated.h"

USTRUCT(BlueprintType)
struct FSkillTooltipAISkillsItem
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Id{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Name{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Damage{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Mana{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double CooldownMs{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Hits{};
};

USTRUCT(BlueprintType)
struct FSkillTooltipAITranslationsItem
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Skill{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Locale{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Label{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Template{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Displayed{};
};

USTRUCT(BlueprintType)
struct FSkillTooltipAIData
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Version{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double MaxWidth{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TArray<FSkillTooltipAISkillsItem> Skills{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TArray<FSkillTooltipAITranslationsItem> Translations{};
};

namespace SkillTooltipAI
{
    inline bool Parse(const FString& Text, FSkillTooltipAIData& Data)
    {
        return FJsonObjectConverter::JsonObjectStringToUStruct(Text, &Data, 0, 0) && Data.Version == 1;
    }

    inline bool Write(const FSkillTooltipAIData& Data, FString& Text)
    {
        return FJsonObjectConverter::UStructToJsonObjectString(Data, Text);
    }
}
