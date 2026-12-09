/** /services/print renders straight into the website layout; this layout only passes its page through. */
export default function PrintLayout({ children }: LayoutProps<"/services/print">) {
  return children;
}
