
package KLINK;

public record NewsRequest(
    String text,
    Integer factScore,
    String riskLevel,
    String inputType
) {
}
