package com.campusbites.service;

import org.junit.jupiter.api.Test;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BillSplitServiceTest {

    @Test
    void hackathonDemoScenarioExactSplit() {
        // Nithi 120, Friend1 150, Friend2 140, Friend3 100, Friend4 70 => Subtotal 580
        long[] weights = {12000, 15000, 14000, 10000, 7000};
        long charges = 5000; // ₹50
        long discount = 5000; // ₹50

        long[] cShares = BillSplitService.allocateLargestRemainder(charges, weights);
        long[] dShares = BillSplitService.allocateLargestRemainder(discount, weights);

        assertEquals(charges, Arrays.stream(cShares).sum());
        assertEquals(discount, Arrays.stream(dShares).sum());

        long finalSum = 0;
        for (int i = 0; i < weights.length; i++) {
            finalSum += weights[i] + cShares[i] - dShares[i];
        }
        assertEquals(58000, finalSum);
    }

    @Test
    void oddMemberCountsAndNonDivisibleAmounts() {
        // 3 equal members splitting ₹50 charges & ₹20 discount
        long[] weights3 = {10000, 10000, 10000};
        long[] c3 = BillSplitService.allocateLargestRemainder(5000, weights3);
        long[] d3 = BillSplitService.allocateLargestRemainder(2000, weights3);
        assertEquals(5000, Arrays.stream(c3).sum());
        assertEquals(2000, Arrays.stream(d3).sum());

        // 7 uneven members splitting ₹47.33 charges & ₹33.33 discount
        long[] weights7 = {7500, 12050, 9900, 14325, 6000, 8875, 11100};
        long[] c7 = BillSplitService.allocateLargestRemainder(4733, weights7);
        long[] d7 = BillSplitService.allocateLargestRemainder(3333, weights7);
        assertEquals(4733, Arrays.stream(c7).sum());
        assertEquals(3333, Arrays.stream(d7).sum());
    }

    @Test
    void singleMemberOrder() {
        long[] weights1 = {15000};
        long[] c1 = BillSplitService.allocateLargestRemainder(5000, weights1);
        assertEquals(5000, c1[0]);
    }
}
