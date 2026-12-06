import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { ebayBuyLink, isPriceByGradeTable, queryForGrade } from "../lib/ebay-buy.mjs";
import type { EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./GradeShopTable.module.css";

function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement(node)) return nodeText((node.props as { children?: ReactNode }).children);
  return "";
}

type NodeEl = ReactElement<{ children?: ReactNode }>;

function elementChildren(node: ReactNode): NodeEl[] {
  return Children.toArray(node).filter((child): child is NodeEl => isValidElement(child));
}

function firstElement(node: ReactNode, type: string): NodeEl | undefined {
  return elementChildren(node).find((child) => child.type === type);
}

export default function GradeShopTable({
  children,
  config,
  placement,
}: {
  children: ReactNode;
  config: EbayBuyConfig;
  placement: string;
}) {
  const sections = elementChildren(children);
  const thead = sections.find((child) => child.type === "thead");
  const tbody = sections.find((child) => child.type === "tbody");
  const headerRow = thead ? firstElement(thead.props.children, "tr") : undefined;
  const headers = headerRow
    ? elementChildren(headerRow.props.children)
      .filter((cell) => cell.type === "th" || cell.type === "td")
      .map((cell) => nodeText(cell.props.children))
    : [];

  if (!config || !isPriceByGradeTable(headers) || !thead || !tbody || !headerRow) {
    return <div className="table-scroll"><table>{children}</table></div>;
  }

  const shopHead = (
    <th key="shop-grade-head" className={styles.head} scope="col">
      Shop
    </th>
  );
  const enhancedHead = cloneElement(thead, undefined, cloneElement(headerRow, undefined, [...elementChildren(headerRow.props.children), shopHead]));

  const bodyRows = elementChildren(tbody.props.children).map((row, index) => {
    if (row.type !== "tr") return row;
    const cells = elementChildren(row.props.children);
    const grade = nodeText(cells[0]?.props?.children);
    const query = queryForGrade(config, grade);
    const link = query ? ebayBuyLink(query, `${placement}-grade-${index + 1}`) : null;
    const shopCell = (
      <td key="shop-grade-cell" className={styles.cell}>
        {link ? (
          <a className={styles.link} href={link.href} target="_blank" rel={link.rel}>
            Shop this grade
            <span className="sr-only">{` ${grade} on eBay. Paid link.`}</span>
          </a>
        ) : null}
      </td>
    );
    return cloneElement(row, { key: row.key ?? `grade-row-${index}` }, [...cells, shopCell]);
  });

  return (
    <div className={`table-scroll ${styles.wrap}`}>
      <table>
        {enhancedHead}
        {cloneElement(tbody, undefined, bodyRows)}
      </table>
    </div>
  );
}
