import React from "react"

import { bmiRows } from "@/components/reports/bmiRows"
import { BmiData, ReportEntryInterface } from "@/libs/interfaces"

const SECTIONS = ["Body", "Exercise", "Mind", "Nutrition"]

const Section = ({ title, items }: { title: string, items: string[] }) => (
  <div className="mb-14 w-full">
    <h2 className="mb-10 text-18 font-bold text-black sm:text-24">{title}</h2>
    {items.map((item, index) => (
      <div key={index} className="w-full text-14 text-grey-dark sm:text-16">
        <ul className="ml-20">
          <li className="list-disc">{item}</li>
        </ul>
      </div>
    ))}
  </div>
)

interface ReportSectionsProps {
  entries: ReportEntryInterface[]
  /** Adds the body measurements after the first section. */
  bmi?: BmiData
}

const ReportSections = ({ entries, bmi }: ReportSectionsProps) => (
  <>
    <div className="mb-16 w-full text-32 font-bold text-blue sm:text-40">Report</div>
    <div className="mb-28 w-full text-16 font-bold text-grey-med sm:text-20">The evaluation form identified the following:</div>
    {SECTIONS.map((section) => (
      <React.Fragment key={section}>
        <Section items={entries.filter(({ title }) => title === section).map(({ text }) => text)} title={section} />
        {section === "Body" && bmi && <Section items={bmiRows(bmi).map((row) => row.join(" - "))} title="BMI" />}
      </React.Fragment>
    ))}
  </>
)

export default ReportSections
