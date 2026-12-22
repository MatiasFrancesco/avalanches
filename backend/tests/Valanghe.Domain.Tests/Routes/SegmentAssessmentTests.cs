using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;
using Valanghe.Domain.Tests.Geography;

namespace Valanghe.Domain.Tests.Routes;

public class SegmentAssessmentTests
{
    private static readonly GeoPoint Start = new(46.5, 11.3);
    private static readonly RouteSegment Segment = new(0, Start, Start.Offset(northMeters: 40, eastMeters: 0), 0);

    [Fact]
    public void Assessed_HasLevelOfAssessment()
    {
        var assessment = new TerrainAssessment(AttentionLevel.Critical, new DangerLevel(3));

        var segmentAssessment = SegmentAssessment.Assessed(Segment, TerrainSamples.Flat(2400), assessment);

        Assert.Equal(AttentionLevel.Critical, segmentAssessment.Level);
    }

    [Fact]
    public void Unavailable_HasDataUnavailableLevelAndReason()
    {
        var segmentAssessment = SegmentAssessment.Unavailable(Segment, UnavailabilityReason.NoValidBulletin);

        Assert.Equal(AttentionLevel.DataUnavailable, segmentAssessment.Level);
        Assert.Equal(UnavailabilityReason.NoValidBulletin, segmentAssessment.Unavailability);
    }
}
