import type { ReactNode } from "react";
import { PARTY_LABELS } from "../../../constants";
import type { Candidate, Incumbent, PartyGroup } from "../../../types/types";
import CandidateAvatar from "./CandidateAvatar";
import { cleanName } from "../../../utils/parseString";
import { Typography } from "@mui/material";

// This function goes unused for the time being until I can figure out the best way to display the primary
// The reason I removed this because it would group candidates of the same party together
// For the Alaska senate race Mary Peltola (D) would be displayed under the second Republican
// Gerald Heikes. Because the other republican is a minor candidate I wanted the two major candidates to be
// displayed sequentially
function groupCandidatesByParty(
  candidates: Candidate[],
  incumbentData: Incumbent | null,
): PartyGroup[] {
  const partyMap = new Map<string, Candidate[]>();
  const incumbents =
    incumbentData &&
    candidates.filter((candidate) => candidate.name === incumbentData.name);
  const nonIncumbentCandidates = incumbentData
    ? candidates.filter((candidate) => candidate.name !== incumbentData.name)
    : candidates;
  if (incumbents) {
    for (const incumbent of incumbents) {
      if (!partyMap.has(incumbent.party)) {
        partyMap.set(incumbent.party, []);
      }
      partyMap.get(incumbent.party)?.push(incumbent);
    }
  }
  for (const candidate of nonIncumbentCandidates) {
    if (!partyMap.has(candidate.party)) {
      partyMap.set(candidate.party, []);
    }
    partyMap.get(candidate.party)!.push(candidate);
  }

  return Array.from(partyMap.entries()).map(([party, candidates]) => ({
    party,
    candidates,
    isPrimary: candidates.some(
      (candidate) => candidate.status === "primary-tbd",
    ),
  }));
}

export function displayCandidateData(
  candidateData: Candidate[] | undefined,
  incumbent: Incumbent | null,
): ReactNode {
  if (!candidateData || candidateData.length === 0) {
    return <Typography>Please select a state</Typography>;
  }

  const incumbents =
    incumbent &&
    candidateData.filter((candidate) => candidate.name === incumbent.name);
  const nonIncumbentCandidates = incumbent
    ? candidateData.filter((candidate) => candidate.name !== incumbent.name)
    : candidateData;
  const candidateList = incumbents
    ? [...incumbents, ...nonIncumbentCandidates]
    : [...candidateData];
  // Refactor the group candidates function
  return (
    <>
      {candidateList.map((candidate, index) => {
        const candidateName = candidate.name.includes(" (")
          ? cleanName(candidate.name)
          : candidate.name;
        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexDirection: "column",
              padding: "20px",
            }}
          >
            <CandidateAvatar name={candidate.name} party={candidate.party} />
            <Typography
              className={`${PARTY_LABELS[candidate.party]}-text`}
              key={index}
              sx={{
                fontWeight: "bold",
                paddingTop: "10px",
              }}
            >
              {`${candidateName} (${candidate.party})`}
            </Typography>
            {incumbent && candidate.name === incumbent.name ? (
              <Typography sx={{ fontWeight: "bold", color: "lightgray" }}>
                Incumbent
              </Typography>
            ) : (
              ""
            )}
          </div>
        );
      })}
    </>
  );
}

export function displayIncumbentData(
  incumbentData: Incumbent | null,
): ReactNode {
  if (incumbentData === null) {
    return <Typography>Vacant seat - no incumbent</Typography>;
  }
  const incumbentName = incumbentData.name.includes(" (")
    ? cleanName(incumbentData.name)
    : incumbentData.name;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
        padding: "20px",
      }}
    >
      <CandidateAvatar name={incumbentData.name} party={incumbentData.party} />
      <Typography>
        <strong>Incumbent: </strong>
        {incumbentName}
      </Typography>
      <Typography>
        <strong>Party: </strong>
        {incumbentData.party}
      </Typography>
      <Typography>
        <strong>First elected: </strong>
        {incumbentData.firstElected}
      </Typography>
      {incumbentData.retiring && (
        <Typography>
          <strong>Retiring</strong>
        </Typography>
      )}
      {incumbentData.note && (
        <Typography>
          <strong>Notes: </strong>
          {incumbentData.note}
        </Typography>
      )}
    </div>
  );
}
