using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Valanghe.Api.OpenApi;

// Gli enum viaggiano come stringhe camelCase: il generatore elenca i valori ma omette il tipo.
internal sealed class EnumAsStringSchemaTransformer : IOpenApiSchemaTransformer
{
    public Task TransformAsync(OpenApiSchema schema, OpenApiSchemaTransformerContext context, CancellationToken cancellationToken)
    {
        if (context.JsonTypeInfo.Type.IsEnum)
        {
            schema.Type = JsonSchemaType.String;
        }

        return Task.CompletedTask;
    }
}
