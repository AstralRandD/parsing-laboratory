ASTRAL VIRTUAL PARSING LABORATORY V04
Experiment 01 — Table Earley recogniser

This is a separate working prototype. V03 remains the classical Earley
laboratory and reference implementation.

Open index.html in a current web browser. The page demonstrates the published
five-state Γ3 Earley table and its traversal on input b b b. Use Next step,
Previous step, and Reset to inspect the work-list process and the sets E0 to E3.

The table is transcribed from the worked Γ3 example in Elizabeth Scott and
Adrian Johnstone, “Earley table traversing parsers”, Science of Computer
Programming 247 (2026), article 103335, section 5.1. The interface shows the
recogniser-table traversal described in section 5.2.

Choose 1 to 8 b tokens. The comparison panel shows the recognition result
and the classical Earley chart item counts for the selected input.

After the final step, use the Parse selector to see each grouping. The BSR
table shows the entries reachable from the complete input. V04 reconstructs
these entries from the completed G3 chart using the published grammar table.
For b b b, nine entries represent three parses.

The V03 browser source and files are not changed by this experiment.

