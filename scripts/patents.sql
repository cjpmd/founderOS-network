-- Published patents owned by the partner universities, with every filing in the
-- same family. Run in Google BigQuery, then save the results as JSON (newline
-- delimited) and pass the file to scripts/import-patents.mjs.
--
-- BigQuery charges by data read. Check the "This query will process..." figure
-- before you press Run, and compare it with your free monthly allowance.
--
-- Inventors' names are left out on purpose: the site doesn't need them.
-- Adding a university: add its names here and in src/config/patent-owners.json.
with owned as (
  select distinct family_id, publication_number
  from `patents-public-data.patents.publications`, unnest(assignee_harmonized) as a
  where regexp_contains(upper(a.name), r'UNIV.*(DUNDEE|ABERTAY|ST\.? ANDREWS)|ABERTAY.*UNIV')
)
select
  p.publication_number, p.application_number, p.family_id, p.country_code,
  p.filing_date, p.priority_date, p.publication_date, p.grant_date,
  p.title_localized, p.abstract_localized,
  array(select a.name from unnest(p.assignee_harmonized) as a) as owners,
  array(select c.code from unnest(p.cpc) as c) as cpc
from `patents-public-data.patents.publications` as p
where p.publication_number in (select publication_number from owned)
   or p.family_id in (select family_id from owned where family_id not in ('-1', '0', ''))
