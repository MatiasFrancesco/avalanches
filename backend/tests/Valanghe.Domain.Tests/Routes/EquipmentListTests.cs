using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;
using Valanghe.Domain.Tests.Geography;

namespace Valanghe.Domain.Tests.Routes;

public class EquipmentListTests
{
    private static readonly GeoPoint Start = new(46.5, 11.3);
    private static readonly RouteSegment Segment = new(0, Start, Start.Offset(northMeters: 40, eastMeters: 0), 0);

    [Fact]
    public void For_AlwaysIncludesTransceiverShovelAndProbe()
    {
        var equipment = EquipmentList.For([Flagged(AvalancheProblemType.WindSlab)]);

        Assert.Equal([EquipmentItem.AvalancheTransceiver, EquipmentItem.Shovel, EquipmentItem.Probe], equipment.Mandatory);
    }

    [Theory]
    [InlineData(AvalancheProblemType.NewSnow)]
    [InlineData(AvalancheProblemType.WindSlab)]
    [InlineData(AvalancheProblemType.PersistentWeakLayers)]
    public void For_SuggestsAirbagAndHelmet_ForDryProblems(AvalancheProblemType dryProblem)
    {
        var equipment = EquipmentList.For([Flagged(dryProblem)]);

        Assert.Equal([EquipmentItem.AirbagPack, EquipmentItem.Helmet], equipment.Suggestions.Select(suggestion => suggestion.Item));
        Assert.All(equipment.Suggestions, suggestion => Assert.Equal([dryProblem], suggestion.MotivatedBy));
    }

    [Fact]
    public void For_SuggestsHeadlamp_ForWetSnow()
    {
        var equipment = EquipmentList.For([Flagged(AvalancheProblemType.WetSnow)]);

        var suggestion = Assert.Single(equipment.Suggestions);
        Assert.Equal(EquipmentItem.Headlamp, suggestion.Item);
        Assert.Equal([AvalancheProblemType.WetSnow], suggestion.MotivatedBy);
    }

    [Fact]
    public void For_GivesAdvice_ForGlidingSnow()
    {
        var equipment = EquipmentList.For([Flagged(AvalancheProblemType.GlidingSnow)]);

        Assert.Empty(equipment.Suggestions);
        var advice = Assert.Single(equipment.Advice);
        Assert.Equal(AvalancheProblemType.GlidingSnow, advice.MotivatedBy);
        Assert.Equal(
            "Nessuna attrezzatura specifica: la difesa è evitare i pendii sotto le fessure di slittamento.",
            advice.Text);
    }

    [Fact]
    public void For_ListsEachSuggestionOnceWithAllMotivatingProblems()
    {
        var equipment = EquipmentList.For(
            [Flagged(AvalancheProblemType.WindSlab), Flagged(AvalancheProblemType.PersistentWeakLayers, AvalancheProblemType.WindSlab)]);

        Assert.Equal([EquipmentItem.AirbagPack, EquipmentItem.Helmet], equipment.Suggestions.Select(suggestion => suggestion.Item));
        Assert.All(
            equipment.Suggestions,
            suggestion => Assert.Equal([AvalancheProblemType.WindSlab, AvalancheProblemType.PersistentWeakLayers], suggestion.MotivatedBy));
    }

    [Fact]
    public void For_HasOnlyMandatoryKit_WithoutProblems()
    {
        var withoutProblems = SegmentAssessment.Assessed(
            Segment,
            TerrainSamples.Flat(2400),
            new TerrainAssessment(AttentionLevel.NoMatch, new DangerLevel(2)));

        var equipment = EquipmentList.For([withoutProblems]);

        Assert.Equal(3, equipment.Mandatory.Count);
        Assert.Empty(equipment.Suggestions);
        Assert.Empty(equipment.Advice);
    }

    [Fact]
    public void For_FlagsIgnoredUnavailableSegments()
    {
        var unavailable = SegmentAssessment.Unavailable(Segment, UnavailabilityReason.NoValidBulletin);

        var withUnavailable = EquipmentList.For([Flagged(AvalancheProblemType.WindSlab), unavailable]);
        var allAvailable = EquipmentList.For([Flagged(AvalancheProblemType.WindSlab)]);

        Assert.True(withUnavailable.IgnoresUnavailableSegments);
        Assert.False(allAvailable.IgnoresUnavailableSegments);
    }

    private static SegmentAssessment Flagged(params AvalancheProblemType[] problemTypes)
    {
        var assessment = new TerrainAssessment(AttentionLevel.Critical, new DangerLevel(3))
        {
            MatchedProblems = [.. problemTypes.Select(Problem)],
        };
        return SegmentAssessment.Assessed(Segment, TerrainSamples.Flat(2400), assessment);
    }

    private static AvalancheProblem Problem(AvalancheProblemType type) =>
        new(type, AspectSet.All, ElevationBand.All, DayPeriod.AllDay);
}
