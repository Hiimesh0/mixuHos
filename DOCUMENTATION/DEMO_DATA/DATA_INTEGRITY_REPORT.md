# Data Integrity & Relationship Reconciliation Report

| Check | Result | Evidence |
|---|---|---|
| Exact 30 demo patients | **PASS** | actual=30 |
| Exact 6 demo doctors | **PASS** | actual=6 |
| All UHIDs unique | **PASS** | unique=30 |
| All appointments reference valid patient & doctor | **PASS** | checked=18 |
| All admissions reference valid patient & bed | **PASS** | checked=8 |
| Discharged GEN-02 bed released to Vacant | **PASS** | GEN-02=Vacant |
| Active ICU-01 bed remains Occupied | **PASS** | ICU-01=Occupied |
