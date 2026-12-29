/**
 * Preloaded inputs for the browser playground (/playground).
 *
 * The sample XML, XPath expression and XSD schema are kept together here so
 * the page and its test suite exercise the same values: the XML must parse,
 * the expression must select the sample's elements, and the schema must
 * validate the sample.
 */

export const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<!-- The canonical form below drops this comment. -->
<record id="1042" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>Ada Lovelace</dc:title>
  <name>Ada Lovelace</name>
  <tags>
    <tag>analysis</tag>
    <tag>engine</tag>
  </tags>
</record>
`;

export const SAMPLE_XPATH = '//dc:title | //tag';

export const SAMPLE_XSD = `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           elementFormDefault="qualified">
  <xs:element name="record">
    <xs:complexType>
      <xs:sequence>
        <xs:any namespace="##other" processContents="lax"/>
        <xs:element name="name" type="xs:string"/>
        <xs:element name="tags" minOccurs="0">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="tag" type="xs:string" maxOccurs="unbounded"/>
            </xs:sequence>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
      <xs:attribute name="id" type="xs:integer" use="required"/>
    </xs:complexType>
  </xs:element>
</xs:schema>
`;

export const SAMPLE_XPATH_HINT =
  'Prefixes must be bound in the document (e.g. //dc:title); unprefixed names match elements in no namespace. Use string(), number() or boolean() for typed scalar results.';
