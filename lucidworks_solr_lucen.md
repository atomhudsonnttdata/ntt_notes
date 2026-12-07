# Lucidworks explained
## What it is
**Lucidworks** is a software company that builds AI-powered search products for businesses. Its main product is **Lucidworks Fusion**, and its newer cloud offering is the **Lucidworks Platform**.

Think of the search box on a large online store or a company intranet. When you type "red running shoes under 3000," something has to find the right products, rank them sensibly, fix your typos, and learn from what other shoppers clicked. Lucidworks sells the engine and tools that do that.

Typical customers are:
- **E-commerce sites:** product search, recommendations, and merchandising
- **Workplace or enterprise search:** finding documents across SharePoint, Confluence, Google Drive, and similar systems
- **Customer support:** helping customers find answers in help articles

## How it works

### The foundation: Apache Solr

Lucidworks Fusion is built on top of **Apache Solr**, a free, open-source search engine. Solr is in turn built on **Apache Lucene**, a Java library that does the core indexing and searching. Lucidworks has long been one of the main commercial companies behind Solr.

So the layers are:

```
Lucene  ->  Solr  ->  Lucidworks Fusion / Platform
(core)      (search server)  (enterprise tools + AI on top)
```

### The basic search flow

1. **Data ingestion (indexing).** Data comes in from databases, websites, files, or SaaS apps through **connectors**.
2. **Index pipelines.** The data is cleaned and enriched before it is stored. For example: pull text out of PDFs, detect the language, extract entities like brand or color, and add synonyms.
3. **The index.** Solr stores the data in an *inverted index*, which works like the index at the back of a book. Instead of "page to words," it maps "word to the documents that contain it." That is why search is fast.
4. **Query pipelines.** When a user searches, the query is processed too: spell correction, synonym expansion, intent detection, and business rules such as "boost the brands on sale."
5. **Ranking (relevance).** Results are scored with text-matching algorithms like BM25, and these days also with **vector or semantic search**, which matches on meaning rather than exact words.
6. **Signals and machine learning.** Clicks, add-to-carts, and purchases are recorded as **signals**. Fusion uses them to automatically promote results people actually choose. This is called *learning to rank*.

### Key concepts

| Concept | Meaning |
|---|---|
| Collection | A searchable set of documents, similar to a database table |
| Connector / Datasource | Pulls data in from a source system |
| Index pipeline | Steps that process data before it is stored |
| Query pipeline | Steps that process a search query |
| Signals | User behavior data, such as clicks and purchases |
| Rules | Manual merchandising, such as pinning, boosting, or burying results |
| Neural / Hybrid search | Combines keyword search with AI vector search |

### Architecture (Fusion 5)

Fusion 5 runs as microservices on **Kubernetes**: Solr, query and indexing services, an admin UI, and Spark for analytics jobs. The Lucidworks Platform is the managed SaaS version, with products such as Springboard (no-code search), Commerce Studio, and Analytics Studio.

## Where to practice and get hands-on experience

Fusion is commercial, licensed software, and you usually can't just download it for free. The best route is to **master Solr first**, since that's about 70% of the underlying skill, and then learn the Fusion-specific parts.

### Step 1: Learn the search basics (free)
- **Apache Solr official tutorial:** [solr.apache.org/guide](https://solr.apache.org/guide/). Work through the "Solr Tutorials" section.
- **Run Solr locally with Docker:**

```bash
docker run -d -p 8983:8983 -v solr_data:/var/solr --name my_solr solr
```

  Then open `http://localhost:8983` in your browser. For the full step-by-step lab that uses the files in this folder (Docker, loading the data, test URLs, and the search UI), see [Hands-on lab: Retail search with Solr](#hands-on-lab-retail-search-with-solr) at the end of this document.
- **Practice projects:**
  - Index a dataset from Kaggle, such as an e-commerce product catalog or movies, into Solr.
  - Try faceting (filters like brand and price), synonyms, spell check, highlighting, and boosting.
  - Build a small search UI in Python (Flask) or JavaScript that calls Solr.
  - Try vector search: Solr 9 and later supports dense vectors, so you can create embeddings with a free model like `sentence-transformers` and do semantic search.

### Step 2: Learn Lucidworks specifically
- **Lucidworks documentation:** [doc.lucidworks.com](https://doc.lucidworks.com). It explains pipelines, signals, connectors, and the APIs in detail. Reading it is useful even without access to the software.
- **Lucidworks training and certification:** Lucidworks offers official courses through its training site (search for "Lucidworks Learn" or "Lucidworks training"). Check there for current free courses and certifications.
- **Trial or demo:** contact Lucidworks through their website to ask for a trial or demo. Access usually goes through sales.
- **At work:** if your company or a client uses Fusion, ask for access to a dev or sandbox environment. That's the most common way people get real Fusion experience.

### Step 3: Deepen your knowledge
- **Book: *AI-Powered Search*** by Trey Grainger (former Lucidworks CTO), Manning. It covers signals, learning to rank, and semantic search, which are exactly the ideas behind Fusion. It includes runnable code.
- **Book: *Relevant Search*** by Doug Turnbull and John Berryman. A good introduction to relevance tuning.
- **Lucidworks blog and YouTube channel:** webinars and demos of Fusion features.
- **Activate conference talks** (Lucidworks' search and AI conference): many recordings are on YouTube.

## Suggested learning path

1. Learn the fundamentals: inverted index, tokenization, analyzers, and relevance scoring (TF-IDF and BM25).
2. Do hands-on Solr work: indexing, querying, facets, schema design, and synonyms.
3. Learn search relevance tuning and learning to rank.
4. Learn vector, semantic, and hybrid search.
5. Learn the Fusion concepts (pipelines, signals, rules) from the docs and training.
6. Get Fusion access through a job, client, or trial, and build a real use case.

**Related skills that help:** Java (Solr plugins), Python (ML and data work), JavaScript (Fusion pipeline stages can be written in JavaScript), REST APIs, Docker or Kubernetes, and some Elasticsearch or OpenSearch, which are competing search engines built on the same concepts.

If you tell me your background (developer, data person, or fresher) and your goal (a job, a project, or a certification), I can turn this into a step-by-step plan or give you a starter Solr project to build.

# Introduction to Apache Solr – Understanding How Solr Works

## 1. Introduction

Since you're learning **Lucidworks**, understanding **Apache Solr** is an excellent starting point. Solr is an important search technology in the Lucidworks ecosystem and provides the core capabilities required to build powerful search applications.

In this tutorial, we'll explore Apache Solr from a developer's perspective, step by step, using practical examples.

By the end of this tutorial, you should understand:

- What Apache Solr is and why it is used.
- The relationship between Apache Lucene, Solr, and Lucidworks.
- How indexing and searching work internally.
- Solr architecture and its important components.
- Essential Solr terminology.
- How to interact with Solr using REST APIs.
- How Solr integrates with Lucidworks and AEM.

---

## 2. What Is Apache Solr?

**Apache Solr** is an open-source, enterprise-grade search platform built on top of **Apache Lucene**.

In simple terms:

> Solr helps applications index, search, retrieve, filter, and analyze large amounts of data efficiently.

Imagine an e-commerce website like Amazon that contains millions of products:

- Mobile phones
- Laptops
- Headphones
- Clothing
- Electronics

When a user searches for:

`Samsung mobile 5G`

The application needs to retrieve relevant products quickly, even if millions of products exist in its database.

Searching through every database record individually would be inefficient for this type of workload.

This is where Apache Solr comes into the picture.

Solr creates an optimized search index that allows applications to retrieve relevant information efficiently.

**Think of Solr as a powerful search engine that sits between your application and your data.**

### Why Do We Use Solr?

Some important capabilities of Apache Solr include:

- **Full-text search:** Search documents using words and phrases.
- **Fast retrieval:** Retrieve relevant documents efficiently using indexes.
- **Filtering:** Narrow down search results based on specific conditions.
- **Faceting:** Display category counts and filtering options.
- **Relevance scoring:** Rank search results based on relevance.
- **Scalability:** Distribute indexes across multiple servers.
- **High availability:** Use replicas to improve availability and query handling.
- **REST APIs:** Communicate with Solr using HTTP requests.

---

## 3. Relationship Between Apache Lucene, Solr, and Lucidworks

This is one of the most important concepts to understand before working with Lucidworks.

| Technology | Responsibility |
|---|---|
| Apache Lucene | Core search and indexing library |
| Apache Solr | Search server built on top of Lucene |
| Lucidworks | Enterprise search platform and solutions built around search technologies |

Think of it this way:

### Apache Lucene – The Search Engine Library

Lucene is a Java-based information retrieval library.

It provides the fundamental capabilities required for:

- Creating search indexes.
- Analyzing text.
- Searching indexed documents.
- Calculating relevance scores.

Lucene is a library, not a standalone HTTP search server.

### Apache Solr – The Search Server

Solr uses Lucene internally and provides additional capabilities around it, such as:

- HTTP-based REST APIs.
- Search request handling.
- Schema and field configuration.
- Query processing.
- Faceting and filtering.
- SolrCloud and distributed search.
- Administration and monitoring interfaces.

For example, Lucene provides the core functionality to search indexed documents, while Solr makes that functionality accessible to applications through HTTP APIs.

### Lucidworks – Enterprise Search Platform

Lucidworks provides enterprise search capabilities and tools for building advanced search applications.

Its Fusion platform uses Apache Solr as an important search engine component and adds capabilities such as data ingestion, indexing pipelines, query pipelines, and relevance management.

---

## 4. How Does Apache Solr Work?

Solr primarily works through two major processes:

1. **Indexing:** Adding and preparing data for searching.
2. **Searching:** Retrieving relevant data from the index.

Let's understand both processes with an e-commerce example.

### Step 1: Indexing – Sending Data to Solr

Suppose your application contains the following product information:

**Original product data:**

```json
{
  "id": "101",
  "name": "Samsung Galaxy S25",
  "brand": "Samsung",
  "category": "Mobile",
  "price": 79999,
  "description": "Samsung 5G smartphone"
}
```

Your application sends this data to Solr using an HTTP request.

Solr then performs the following operations:

1. Receives the product data.
2. Reads the fields such as `name`, `brand`, `category`, and `price`.
3. Applies the configured field types and text analysis.
4. Creates searchable index structures using Apache Lucene.
5. Stores the indexed information in its search index.

This entire process is called **Indexing**.

**Important:** Solr does not simply store a copy of your original database records. It creates optimized index structures that make searching more efficient.

### Step 2: Searching – Retrieving Data from Solr

Now imagine a user searches for:

`Samsung 5G smartphone`

Your application sends a search request to Solr.

Solr performs the following operations:

1. Receives the search query.
2. Analyzes the search terms according to the configured query analysis.
3. Searches the index.
4. Identifies matching documents.
5. Calculates relevance scores.
6. Returns matching documents to the application.

**Example response:**

```json
{
  "response": {
    "numFound": 1,
    "start": 0,
    "docs": [
      {
        "id": "101",
        "name": "Samsung Galaxy S25",
        "brand": "Samsung",
        "category": "Mobile",
        "price": 79999
      }
    ]
  }
}
```

This is how Solr retrieves relevant search results without scanning every product record individually.

---

## 5. Understanding the Complete Solr Architecture

Let's connect the concepts we've learned so far.

### Simplified Solr Architecture

```text
          Frontend / Application
        (Website, Mobile App, AEM)
                    |
                    |
             HTTP / REST API
                    |
                    v
              Apache Solr
                    |
          +---------+---------+
          |         |         |
          v         v         v
     Request     Schema    Query Parser
     Handler              and Processing
          |         |         |
          +---------+---------+
                    |
                    v
              Apache Lucene
                    |
          +---------+---------+
          |                   |
          v                   v
      Analyzers         Inverted Index
          |                   |
          +---------+---------+
                    |
                    v
             Search Results
                    |
                    v
          Frontend / Application
```

### Understanding the Main Components

| Component | Responsibility |
|---|---|
| Request Handler | Receives and processes incoming Solr requests |
| Schema | Defines document fields, field types, and their behavior |
| Analyzer | Processes text during indexing and searching |
| Tokenizer | Splits text into individual tokens |
| Query Parser | Interprets search queries |
| Apache Lucene | Provides the underlying indexing and search functionality |
| Inverted Index | Maps searchable terms to the documents containing them |

**Important distinction:** The Solr index is not simply a copy of the original database. It is an optimized data structure designed for information retrieval.

---

## 6. Important Apache Solr Terminology

When working with Lucidworks, you will frequently encounter the following terms.

### 6.1 Document

A document is an individual record stored in a Solr index.

For example, one product represents one document.

```json
{
  "id": "101",
  "name": "Samsung Galaxy S25",
  "brand": "Samsung",
  "price": 79999
}
```

If your application has 10,000 products, you might have 10,000 documents indexed in Solr.

### 6.2 Field

A field represents an individual property of a document.

For example:

- `id`
- `name`
- `brand`
- `price`
- `category`

Each field has a data type and configuration that determine how Solr stores, indexes, and searches its values.

### 6.3 Collection

A collection is a logical grouping of documents in SolrCloud.

For example:

- `products`
- `customers`
- `articles`

A collection can be distributed across multiple Solr nodes using shards and replicas.

### 6.4 Core

A core is an individual Solr index along with its associated configuration.

In standalone Solr, you commonly work with cores.

In SolrCloud, you generally work with collections.

**Remember:**

- Standalone Solr → Core
- SolrCloud → Collection

### 6.5 Schema

A schema defines how Solr understands and processes your data.

It specifies:

- Field names.
- Field types.
- Whether fields are indexed.
- Whether fields are stored.
- Whether fields are required.
- Whether fields can be used for sorting or faceting.

**Example schema configuration:**

| Field | Data Type | Purpose |
|---|---|---|
| id | string | Unique product identifier |
| name | text_general | Searchable product name |
| brand | string | Brand filtering |
| price | pfloat | Price filtering and sorting |
| category | string | Category filtering |

The schema tells Solr how to process, index, and query each field.

### 6.6 Inverted Index

The inverted index is one of the most important concepts in search technology.

Let's assume we have three documents:

| Document ID | Product Name |
|---|---|
| 1 | Samsung Mobile |
| 2 | Apple Mobile |
| 3 | Samsung Laptop |

A traditional approach might examine each document to find products containing the word `Samsung`.

Instead, Lucene creates an inverted index that conceptually looks like this:

| Term | Document IDs |
|---|---|
| Samsung | 1, 3 |
| Mobile | 1, 2 |
| Apple | 2 |
| Laptop | 3 |

Now, when someone searches for `Samsung`, Lucene can directly identify documents 1 and 3 using the inverted index.

**Remember: An inverted index maps terms to the documents containing those terms.**

This is one of the primary reasons search engines can retrieve information efficiently.

### 6.7 Analyzer and Tokenizer

An analyzer processes text before it is indexed or searched.

Suppose a user searches for:

`Samsung Galaxy Mobile`

Solr can process this text into individual tokens:

```text
Samsung
Galaxy
Mobile
```

Text analysis typically involves three major components:

1. **Character Filters:** Modify text before tokenization.
2. **Tokenizer:** Splits text into individual tokens.
3. **Token Filters:** Transform tokens, remove stop words, apply stemming, synonyms, and other operations.

For example:

Input:

`Running Shoes`

A stemming filter might normalize `Running` to `run`, depending on the configured analyzer.

This helps Solr match different forms of words.

### 6.8 Query

A query tells Solr what information you want to retrieve.

For example:

```text
q=name:Samsung
```

This searches for documents where the `name` field matches `Samsung`.

### 6.9 Faceting

Faceting helps users filter search results based on categories or attributes.

Imagine an online store where a user searches for:

`Mobile`

Solr returns matching products along with facet counts:

| Brand | Count |
|---|---:|
| Samsung | 25 |
| Apple | 18 |
| OnePlus | 12 |

The user can select Samsung to narrow down the search results.

Faceting is commonly used in e-commerce websites to provide category, brand, price, and other filtering options.

### 6.10 Sharding and Replication

These concepts become important when working with large datasets and distributed search environments.

**Sharding**

Sharding divides a collection's index into smaller logical pieces called shards.

These shards can be distributed across multiple Solr nodes.

**Replication**

Replication creates copies of shards to improve availability and distribute query workloads.

For example, if you have 10 million documents, SolrCloud can distribute the index across multiple nodes instead of keeping the entire index on a single machine.

**ZooKeeper** coordinates cluster management and configuration in traditional SolrCloud deployments.

---

## 7. Working with Solr REST APIs

Solr provides HTTP APIs, so you can interact with it using:

- Web browsers.
- Postman.
- Java applications.
- Other programming languages.

Assume you have started Solr locally on port `8983`.

The base URL is:

```text
http://localhost:8983/solr/
```

Suppose you have created a collection called `products`.

### Example 1: Add Documents to Solr

Send a POST request:

```http
POST http://localhost:8983/solr/products/update?commit=true
Content-Type: application/json
```

**Request body:**

```json
[
  {
    "id": "101",
    "name": "Samsung Galaxy S25",
    "brand": "Samsung",
    "category": "Mobile",
    "price": 79999
  },
  {
    "id": "102",
    "name": "Apple iPhone 17",
    "brand": "Apple",
    "category": "Mobile",
    "price": 89999
  }
]
```

This sends two product documents to the Solr index.

### Example 2: Retrieve All Documents

Open the following URL:

```text
http://localhost:8983/solr/products/select?q=*:*&wt=json
```

This retrieves all documents in the collection.

### Example 3: Search for Samsung Products

```text
http://localhost:8983/solr/products/select?q=brand:Samsung&wt=json
```

This retrieves products whose `brand` field matches `Samsung`.

### Example 4: Search by Category

```text
http://localhost:8983/solr/products/select?q=category:Mobile&wt=json
```

This retrieves products belonging to the Mobile category.

### Example 5: Filter Products by Price

```text
http://localhost:8983/solr/products/select?q=*:*&fq=price:[50000 TO 90000]&wt=json
```

This retrieves products priced between 50,000 and 90,000.

**Note:** These examples assume that the collection exists and the fields have been configured appropriately. The field types must also support the requested operations.

---

## 8. Understanding Important Solr Query Parameters

When developing search applications, you will frequently use the following parameters.

| Parameter | Meaning | Example |
|---|---|---|
| q | Main search query | `q=brand:Samsung` |
| fq | Filter query | `fq=category:Mobile` |
| fl | Fields to return | `fl=id,name,price` |
| rows | Number of results | `rows=10` |
| start | Pagination offset | `start=0` |
| sort | Sorting results | `sort=price asc` |
| wt | Response format | `wt=json` |

### Practical Example

```text
http://localhost:8983/solr/products/select?q=*:*
&fq=category:Mobile
&fl=id,name,price
&sort=price asc
&rows=10
&start=0
&wt=json
```

Let's understand what happens:

1. `q=*:*` → Finds all documents.
2. `fq=category:Mobile` → Filters only Mobile products.
3. `fl=id,name,price` → Returns only ID, name, and price.
4. `sort=price asc` → Sorts products by price in ascending order.
5. `rows=10` → Returns a maximum of 10 documents.
6. `start=0` → Starts from the first result.
7. `wt=json` → Returns the response in JSON format.

**Important:** `q` determines the main query, whereas `fq` applies additional filtering without changing the main query's relevance calculation.

---

## 9. How Does Solr Connect with Lucidworks?

Now let's connect what we've learned to Lucidworks.

Lucidworks provides enterprise search capabilities and tools for building advanced search applications.

Its Fusion platform uses Apache Solr as an important search engine component.

A simplified search workflow looks like this:

```text
        Data Sources
   (Databases, Websites,
      Files, APIs, CMS)
             |
             v
      Data Connectors
             |
             v
     Indexing Pipelines
   (Extract, Transform,
       Enrich, Prepare)
             |
             v
        Apache Solr
     (Index Documents)
             |
             v
      Query Pipelines
   (Process and Improve
       Search Queries)
             |
             v
       Search API
             |
             v
      Search Application
      (Display Results)
```

### Understanding the Main Lucidworks Components

| Component | Responsibility |
|---|---|
| Connectors | Collect data from external sources |
| Indexing Pipelines | Process, transform, and prepare data |
| Apache Solr | Index and search documents |
| Query Pipelines | Process and improve search queries |
| Relevance Tuning | Improve the quality and ordering of search results |
| Search API | Allows applications to communicate with search services |

**Important:** The exact features, architecture, and terminology can vary depending on the Lucidworks product and version.

---

## 10. How Solr Relates to Your AEM Development Experience

Since you've worked with Adobe Experience Manager (AEM), let's understand how Solr can be integrated into an AEM-based application.

Imagine a Solr-powered search feature on a Solstice website.

Suppose AEM contains 5,000 research chemical product pages.

You want users to search for:

`Chromatography solvents`

A possible integration architecture would look like this:

```text
             AEM
      (Content Pages / DAM)
               |
               v
       Content Extraction
       or Synchronization
               |
               v
        Indexing Pipeline
               |
               v
          Apache Solr
       (Searchable Index)
               |
               v
         Search API
               |
               v
        AEM Servlet / API
               |
               v
        AEM Frontend
               |
               v
      Search Results UI
   (Results, Filters, Facets,
       Sorting, Pagination)
```

### Step-by-Step Workflow

1. AEM content is extracted or synchronized into a search indexing process.
2. The indexing process converts AEM content into searchable documents.
3. Solr indexes these documents.
4. The AEM frontend sends a search request through an appropriate search API.
5. Solr processes the query and finds relevant products.
6. The application displays search results, filters, and pagination.

### Example: AEM Content Indexed in Solr

A searchable AEM document might look like this:

```json
{
  "id": "product-101",
  "title": "Chromatography Solvent",
  "description": "High purity laboratory solvent",
  "category": "Solvents",
  "country": "US",
  "language": "en"
}
```

You can then search by:

- Title.
- Description.
- Category.
- Country.
- Language.

### Where Your Existing AEM Knowledge Helps

Your existing AEM development experience is useful when implementing this type of integration.

| AEM Concept | Potential Responsibility |
|---|---|
| Sling Models | Prepare content data for the frontend |
| Sling Servlets | Expose search-related endpoints |
| REST APIs | Communicate with Solr or Lucidworks |
| JCR | Access and extract repository content |
| OSGi Services | Manage configurable integration services |
| HTL | Render search interfaces |
| Java | Implement backend integration logic |
| Maven | Manage dependencies and build the application |

For example, you could create an AEM Sling Servlet that receives a search keyword, calls the Lucidworks or Solr search API, processes the response, and returns the results to the frontend.

**Important:** AEM does not automatically synchronize its content with Solr. You need an indexing or synchronization mechanism, which may be provided by Lucidworks connectors, custom integration logic, or another ingestion process.

---

## 11. Recommended Learning Roadmap for Solr and Lucidworks

Rather than trying to understand everything at once, follow this learning sequence.

### Phase 1: Solr Fundamentals

Start with the basics.

- What is Apache Solr?
- What is Apache Lucene?
- Relationship between Lucene, Solr, and Lucidworks.
- Documents and fields.
- Cores and collections.
- Indexing and searching.

### Phase 2: Solr Architecture

Understand how Solr works internally.

- Inverted Index.
- Schema and field types.
- Analyzers and tokenizers.
- Character filters and token filters.
- Commit and update operations.
- Solr request handlers.

### Phase 3: Solr Querying

Learn how to retrieve and manipulate search results.

- Standard query syntax.
- Query parameters.
- Filter queries.
- Sorting.
- Pagination.
- Faceting.
- Field selection.

### Phase 4: Advanced Solr Concepts

Explore distributed search and relevance.

- Relevance scoring.
- Synonyms and stemming.
- Sharding and replication.
- SolrCloud.
- ZooKeeper.
- Distributed search.
- Performance optimization.

### Phase 5: Lucidworks Platform

Move from Solr fundamentals to enterprise search development.

- Lucidworks architecture.
- Data connectors.
- Indexing pipelines.
- Query pipelines.
- Search profiles and APIs.
- Relevance tuning.
- Data enrichment.
- Search analytics.

### Phase 6: Build a Practical Project

Apply what you've learned by building a product search application.

Suggested implementation steps:

1. Set up Apache Solr locally.
2. Create a products collection.
3. Define the required fields and schema.
4. Index sample product data.
5. Implement search APIs.
6. Add filters and facets.
7. Implement sorting and pagination.
8. Integrate the search functionality with an AEM frontend.

---

## 12. Official Learning Resources

Use the following resources to deepen your understanding.

### Apache Solr

- [Apache Solr Official Website](https://solr.apache.org/)
- [Apache Solr Documentation](https://solr.apache.org/guide/solr/latest/)
- [Solr Getting Started Guide](https://solr.apache.org/guide/solr/latest/getting-started/)

### Apache Lucene

- [Apache Lucene Official Website](https://lucene.apache.org/)

### Lucidworks

- [Lucidworks Official Website](https://lucidworks.com/)
- [Lucidworks Documentation](https://doc.lucidworks.com/)

---

## 13. Final Takeaways

Before moving to advanced Lucidworks concepts, make sure you understand these fundamentals:

1. **Apache Lucene** is the underlying Java search library.
2. **Apache Solr** is a search server built on top of Lucene.
3. **Indexing** prepares data so that it can be searched efficiently.
4. **Searching** retrieves relevant documents from the index.
5. **Inverted Index** maps terms to the documents containing them.
6. **Schema** defines how Solr processes and stores document fields.
7. **Analyzers** process text during indexing and searching.
8. **Faceting** provides structured filtering options.
9. **Sharding and Replication** help Solr scale and improve availability.
10. **Lucidworks Fusion** provides enterprise search capabilities around technologies such as Solr.

**My recommendation:** Focus on understanding Apache Solr fundamentals and practice its REST APIs before moving into Lucidworks indexing pipelines and query pipelines. Once you understand how Solr indexes and retrieves documents, understanding the Lucidworks architecture becomes much easier.

---

# Hands-on lab: Retail search with Solr

This lab uses the files in this folder to run Solr in Docker, load about 540,000 real retail transactions into it, try every important query type in the browser, change relevance with synonyms and boosting, and test it all through a small search website.

It was tested on Windows with PowerShell, Docker Desktop, Solr 10.1, and Python 3.15. All commands below are for **PowerShell** unless marked otherwise.

## What's in this folder

| File | What it is |
|---|---|
| `data.csv` | The dataset: one row per product line on an invoice (UK online retailer, Dec 2010 to Dec 2011), about 541,909 rows and 45 MB |
| `data.json` | The same data as JSON. Not used in this lab; the upload script reads the CSV |
| `upload_products_solr.py` | Python script that creates the schema in Solr and uploads `data.csv` |
| `frontend/index.html`, `style.css`, `app.js` | The search website (plain HTML, CSS, and JavaScript) |
| `frontend/server.py` | Small Python web server that serves the website and forwards `/solr/...` requests to Solr |
| `lucidworks_solr_lucen.md` | This guide |

The CSV columns are:

```text
InvoiceNo,StockCode,Description,Quantity,InvoiceDate,UnitPrice,CustomerID,Country
536365,85123A,WHITE HANGING HEART T-LIGHT HOLDER,6,12/1/2010 8:26,2.55,17850,United Kingdom
```

## Overview of what you'll build

```text
 data.csv --(upload_products_solr.py)--> Solr in Docker (port 8983), collection "retail"
                                                ^
                                                | /solr/... requests
 Browser --> http://localhost:8000 --> frontend/server.py (port 8000)
```

## Prerequisites

| Tool | Why | How to check |
|---|---|---|
| Docker Desktop | Runs Solr in a container | `docker version` shows both Client and Server |
| Python 3.10 or later | Runs the upload script and the frontend server | `python --version` |
| Python `requests` library | Used by the upload script | `python -c "import requests"` gives no error |
| A web browser | Solr Admin UI and the search website | |
| Free ports 8983 and 8000 | Solr uses 8983, the website uses 8000 | See Troubleshooting if a port is taken |

Install `requests` if it's missing:

```powershell
python -m pip install requests
```

Open PowerShell in this folder for all the steps:

```powershell
cd "C:\Users\352043\Desktop\New folder"
```

## Step 1: Start Docker Desktop

1. Open **Docker Desktop** from the Start menu.
2. Wait until it shows **Engine running** (green) in the bottom-left corner. The first start can take a minute.
3. Check from PowerShell:

```powershell
docker version
```

If you see `error during connect` or `The system cannot find the file specified`, Docker Desktop is not running yet. Wait and try again.

## Step 2: Start Solr in a Docker container

### First time only: create the container

```powershell
docker run -d -p 8983:8983 -v solr_data:/var/solr --name my_solr solr
```

What each part means:

| Part | Meaning |
|---|---|
| `docker run -d` | Create and start a container in the background (detached) |
| `-p 8983:8983` | Make Solr's port 8983 inside the container available on your PC at port 8983 |
| `-v solr_data:/var/solr` | Store Solr's data in a named Docker volume called `solr_data`, so your index survives if the container is deleted and recreated |
| `--name my_solr` | Name the container `my_solr` so you can refer to it in other commands |
| `solr` | The official Solr image from Docker Hub (latest version). Use `solr:10.1` to pin a version |

The first run downloads the image (about 500 MB), so it can take a few minutes.

### Every other time: start the existing container

```powershell
docker start my_solr
```

If you get `Conflict. The container name "/my_solr" is already in use` when running `docker run`, the container already exists. Use `docker start my_solr` instead.

### Check that Solr is running

```powershell
docker ps
```

You should see `my_solr` with status `Up` and ports `0.0.0.0:8983->8983/tcp`.

Wait about 15 to 30 seconds after starting, then open **http://localhost:8983** in your browser. You should see the Solr Admin dashboard.

To see Solr's log (useful if the page doesn't load):

```powershell
docker logs my_solr --tail 50
```

### SolrCloud mode or standalone mode?

The Solr 10 Docker image starts in **SolrCloud mode** by default, with a built-in ZooKeeper. In SolrCloud you work with **collections**, which are managed through the Collections API (`/solr/admin/collections`). In standalone mode you work with **cores** (`/solr/admin/cores`).

To check which mode you're in, open http://localhost:8983/solr/admin/collections?action=LIST. If it returns a list of collections, you are in SolrCloud mode. If it returns an error saying it only works in SolrCloud mode, you're in standalone mode.

## Step 3: Create the `retail` collection

The upload script and the website both expect a collection called `retail`. A new Solr has no collections, so you must create one first. If you skip this step, the script fails with `404 Client Error: Not Found for url: http://localhost:8983/solr/retail/config`.

```powershell
docker exec my_solr solr create -c retail
```

- `docker exec my_solr` runs a command inside the running container.
- `solr create -c retail` creates a collection named `retail`, with 1 shard and 1 replica.

Expected output (warnings in between are normal):

```text
Created collection 'retail' with 1 shard(s), 1 replica(s) with config-set 'retail'
```

The warning about "data driven schema functionality" is expected. The upload script turns that feature off (see Step 4).

`solr create` copies Solr's built-in `_default` configset into a new configset named `retail`. That matters: the schema fields and synonyms you add later are saved only in the `retail` configset and don't affect other collections.

Check that it exists:

```powershell
Invoke-RestMethod "http://localhost:8983/solr/admin/collections?action=LIST"
```

The output should include `retail`. You can also see it in the Admin UI under **Collections**.

The same `solr create -c retail` command also works in standalone mode, where it creates a core instead of a collection.

**Avoid** creating the collection with `collection.configName=_default` in the Collections API. That makes the collection edit the shared `_default` configset, so its schema changes also show up in every other collection that uses `_default`.

## Step 4: Load the data into Solr

### 4.1 Check the file path in the script

Open `upload_products_solr.py` and check the settings at the top:

```python
SOLR = "http://localhost:8983/solr/retail"
CSV_FILE = r"C:\Users\352043\Desktop\New folder\data.csv"  # change to your file path
BATCH_SIZE = 5000
```

If you moved the folder or are on a different PC, change `CSV_FILE` to where `data.csv` is now.

### 4.2 Run the upload

```powershell
python .\upload_products_solr.py
```

Expected output (takes about 20 to 60 seconds):

```text
1) Setting up schema...
   Schema created.
2) Uploading data...
   5,000 rows sent...
   10,000 rows sent...
   ...
   540,000 rows sent...
   Done: 541,908 rows indexed, 0 skipped, in 20s
3) Solr now has 541,908 documents.
```

### 4.3 What the script does

**Step 1: schema setup.**

1. It sets `update.autoCreateFields=false`. Without this, Solr guesses a type for every new field it sees ("schemaless" mode). Guesses are often wrong; for example, `InvoiceNo` would become a number and then fail on `C536383`.
2. It adds a custom field type `text_retail`:
   - At index time: split text into words (`StandardTokenizer`) and lowercase them.
   - At query time: the same, plus `ManagedSynonymGraphFilter`, which expands synonyms from a list called `retail` that you can edit over the REST API (Step 7).
3. It adds these fields:

| Field | Solr type | Why this type |
|---|---|---|
| `id` | string (built in) | Unique key: the CSV row number |
| `InvoiceNo` | `string` | Exact-match ID; can contain letters (`C536383`) |
| `StockCode` | `string` | Exact-match product code (`85123A`) |
| `Description` | `text_retail` | Free-text search, with synonyms at query time |
| `Quantity` | `pint` | Integer: range filters and sorting |
| `InvoiceDate` | `pdate` | Date: date-range filters and sorting |
| `UnitPrice` | `pdouble` | Decimal number: price ranges and sorting |
| `CustomerID` | `string` | Exact-match ID |
| `Country` | `string` | Exact match, used for filters and facets |
| `TotalPrice` | `pdouble` | Added by the script: `Quantity * UnitPrice` |
| `IsCancelled` | `boolean` | Added by the script: `true` if `InvoiceNo` starts with `C` |

**Step 2: cleaning each row** (a mini "index pipeline", like Fusion has):

- Trims spaces from text values.
- Converts `12/1/2010 8:26` to Solr's date format `2010-12-01T08:26:00Z`.
- Calculates `TotalPrice` and `IsCancelled`.
- Leaves out `CustomerID` when it's empty (about 25% of rows), and turns `17850.0` into `17850`.
- Skips rows that can't be parsed and prints the first 5.
- Reads the file as Latin-1, because the original dataset is not valid UTF-8.

**Step 3: upload.** Sends documents in batches of 5,000 to `/update`, then makes one `commit` at the end. Documents are not searchable until they are committed.

### 4.4 Re-running the script

You can run it again. Each document's `id` is its row number, so re-running **overwrites** the same documents instead of creating duplicates. On re-runs, the schema step prints `Schema response (ok to ignore 'already exists' on re-runs): {... "status":400 ... "msg":"error processing commands" ...}`. This is safe to ignore: the field type and fields already exist from the first run, so Solr rejects adding them again.

### 4.5 Start over with an empty index

Delete all documents but keep the schema:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8983/solr/retail/update?commit=true" -ContentType "application/json" -Body '{"delete":{"query":"*:*"}}'
```

Delete the collection and its configset completely (schema and synonyms too), then go back to Step 3:

```powershell
Invoke-RestMethod "http://localhost:8983/solr/admin/collections?action=DELETE&name=retail"
Invoke-RestMethod "http://localhost:8983/solr/admin/configs?action=DELETE&name=retail"
```

## Step 5: Look at the data in the Solr Admin UI

1. Open **http://localhost:8983/solr/#/**.
2. In the left menu, use the **Collection Selector** dropdown and pick `retail`.
3. Click **Overview**. **Num Docs** should be `541908`.
4. Click **Query**, leave `q` as `*:*`, and click **Execute Query**. You'll see the first 10 documents as JSON. The request URL is shown at the top of the results; click it to open it in a new tab.
5. Click **Schema**, then pick a field like `Description` from the dropdown to see its type. Click **Load Term Info** to see the most common words in that field.
6. Click **Analysis**. Pick field type `text_retail`, type `White Metal Lantern` in both boxes, and click **Analyse Values**. This shows exactly how the text is split and lowercased at index and query time, and on the query side how synonyms are added.

## Step 6: Test searches in the browser

Paste these URLs into the browser address bar. The browser encodes spaces and quotes for you. Each example also has a button in the **Learning examples** tab of the website (Step 8).

The expected counts below were measured on this dataset **without any synonyms**. Counts for `Description` searches go up once you add synonyms in Step 7.

### Basic searches

| What you're learning | URL | Expected |
|---|---|---|
| Count everything | http://localhost:8983/solr/retail/select?q=*:*&rows=0 | `numFound` 541,908 |
| Word search in a text field | http://localhost:8983/solr/retail/select?q=Description:lantern | matches "WHITE METAL LANTERN" and others |
| Exact match on an alphanumeric ID | http://localhost:8983/solr/retail/select?q=InvoiceNo:C536383 | 1 |
| Exact match on a product code | http://localhost:8983/solr/retail/select?q=StockCode:85123A | 2,313 |

`rows=0` means "only give me the count, no documents."

### Text field versus string field

- http://localhost:8983/solr/retail/select?q=Country:united returns **0** results, because `Country` is a `string` field and only matches the exact full value.
- http://localhost:8983/solr/retail/select?q=Country:"United Kingdom"&rows=0 matches **495,477**.

String fields are also case-sensitive: `Country:"united kingdom"` returns 0. Use string fields for filters and facets, and text fields for free-text search. This matters a lot in Solr and in Fusion.

### A search like a real search box (edismax)

http://localhost:8983/solr/retail/select?q=red heart&defType=edismax&qf=Description&fl=Description,UnitPrice,score

| Parameter | Meaning |
|---|---|
| `q=red heart` | What the user typed |
| `defType=edismax` | Solr's user-friendly query parser: it doesn't fail on odd input, and it searches several fields at once |
| `qf=Description` | The fields to search in. You can give several with weights, e.g. `qf=Description^2 StockCode` |
| `fl=Description,UnitPrice,score` | The fields to return. `score` shows how relevant each result is |

Results containing both "red" and "heart" get a higher score than results with only one of the words.

### Filters (like the filters on a shopping site)

| Filter | URL | Expected |
|---|---|---|
| France, cancelled orders only | http://localhost:8983/solr/retail/select?q=*:*&fq=Country:France&fq=IsCancelled:true | 149 |
| Price 10 to 20, most expensive first | http://localhost:8983/solr/retail/select?q=*:*&fq=UnitPrice:[10 TO 20]&sort=UnitPrice desc&fl=Description,UnitPrice | sorted by price |
| December 2010 | http://localhost:8983/solr/retail/select?q=*:*&fq=InvoiceDate:[2010-12-01T00:00:00Z TO 2010-12-31T23:59:59Z]&rows=0 | 42,480 |

`fq` is a **filter query**. It narrows the results without changing their ranking. Several `fq` parameters are combined with AND. Solr also caches filters, so repeating the same filter is very fast.

Range syntax: `[A TO B]` includes both ends, `{A TO B}` excludes them, and `*` means no limit, e.g. `UnitPrice:[100 TO *]`.

### Facets (the "Brand (25), Color (12)" counts on shopping sites)

- http://localhost:8983/solr/retail/select?q=*:*&rows=0&facet=true&facet.field=Country shows the number of rows per country.
- http://localhost:8983/solr/retail/select?q=Description:lantern&rows=0&facet=true&facet.field=Country shows per-country counts for "lantern" only.

Look for `facet_counts` → `facet_fields` → `Country` in the response. It is a list of name and count pairs: `["United Kingdom", 495477, "Germany", 9495, ...]`.

### Statistics

http://localhost:8983/solr/retail/select?q=*:*&rows=0&stats=true&stats.field=TotalPrice

Look for `stats` → `stats_fields` → `TotalPrice`. It gives `min`, `max`, `sum` (total sales), `mean` (average line value), `count`, and `stddev`. Negative values are cancelled orders and returns.

### Testing from PowerShell instead of the browser

`Invoke-RestMethod` turns the JSON response into PowerShell objects. Put the URL in single quotes, and encode a space as `%20` and a double quote as `%22`:

```powershell
(Invoke-RestMethod 'http://localhost:8983/solr/retail/select?q=*:*&rows=0').response.numFound
(Invoke-RestMethod 'http://localhost:8983/solr/retail/select?q=Country:%22United%20Kingdom%22&rows=0').response.numFound
```

## Step 7: Change relevance with synonyms and boosting

This is the core of what Fusion relevance work involves.

### Synonyms (make "lamp" also find "lantern")

1. Search http://localhost:8983/solr/retail/select?q=Description:lamp&rows=0 and note `numFound`.
2. Add a synonym group in PowerShell. All words in the list will match each other:

```powershell
Invoke-RestMethod -Method Put -Uri "http://localhost:8983/solr/retail/schema/analysis/synonyms/retail" -ContentType "application/json" -Body '["lamp","lantern","light"]'
```

3. Reload the collection so the change takes effect. Open this URL in the browser:

   http://localhost:8983/solr/admin/collections?action=RELOAD&name=retail

   If that returns an error, your Solr is in standalone mode. Use this one instead:

   http://localhost:8983/solr/admin/cores?action=RELOAD&core=retail

4. Search for `lamp` again. `numFound` goes up, because lanterns and lights now match too.

More synonym commands:

```powershell
# See all current synonyms
Invoke-RestMethod "http://localhost:8983/solr/retail/schema/analysis/synonyms/retail"

# One-way mapping: searching "lamp" also finds "lantern", but not the other way round
Invoke-RestMethod -Method Put -Uri "http://localhost:8983/solr/retail/schema/analysis/synonyms/retail" -ContentType "application/json" -Body '{"lamp":["lantern"]}'

# Remove the synonyms for one word (then reload the collection again)
Invoke-RestMethod -Method Delete -Uri "http://localhost:8983/solr/retail/schema/analysis/synonyms/retail/light"
```

Things to know about synonyms:

- **Use lowercase words.** The analyzer lowercases text before the synonym filter runs, and the synonym list is case-sensitive, so `"Lamp"` would never match.
- **Always reload** after changing synonyms. Nothing changes until you do.
- **No re-indexing is needed.** These synonyms are only applied at query time.
- They only work on `text_retail` fields, which here means `Description`. They don't apply to string fields like `Country`.
- Be careful with broad words. `light` also matches "T-LIGHT HOLDER", which is probably not what someone searching for "lamp" wants. Checking for side effects like this is a big part of real relevance tuning.

### Boosting (push some results higher)

Make results from France rank first, like a business rule:

http://localhost:8983/solr/retail/select?q=lantern&defType=edismax&qf=Description&bq=Country:France^5&fl=Description,Country,score

Then remove `&bq=Country:France^5` and compare the order and scores:

http://localhost:8983/solr/retail/select?q=lantern&defType=edismax&qf=Description&fl=Description,Country,score

- `bq` (boost query) adds extra score to documents that match it. It does **not** remove other results. If you want to remove them, use `fq`.
- `^5` is the weight. A higher number pushes those results higher. Try `^1` and `^50`.
- `bq` only works with `defType=edismax` (or `dismax`).

## Step 8: Test everything in the search website (UI)

The browser can't call Solr directly from a web page on another port, because Solr doesn't send CORS headers. That is why `frontend/server.py` exists: it serves the website on port 8000 and passes every `/solr/...` request on to Solr on port 8983.

### 8.1 Start the website

Solr must be running and the data loaded (Steps 2 to 4). Then, in a **new** PowerShell window:

```powershell
cd "C:\Users\352043\Desktop\New folder\frontend"
python server.py
```

You should see:

```text
Open http://localhost:8000  (proxying /solr/* to http://localhost:8983)
```

Keep this window open while you use the website. Open **http://localhost:8000** in your browser. To stop the server, press `Ctrl + C` in that window.

Don't open `index.html` by double-clicking it. The page loads, but every search fails, because the browser blocks requests from a local file to Solr.

### 8.2 Test checklist: Search tab

When the page opens, it runs `*:*` automatically and shows **541,908 results**. Under the results count you'll see **Solr request**: the exact URL the page sent to Solr. Click it to see the raw JSON. This is the best way to learn how each UI control maps to a Solr parameter.

| Try this | What you should see | Solr feature |
|---|---|---|
| Type `red heart` and click **Search** | Products with "red" and/or "heart", matching words highlighted in yellow, and a score for each row | edismax, `qf`, highlighting (`hl`) |
| Search `85123A` | Rows for stock code 85123A | `qf` includes `StockCode` |
| Search `C536383` | 1 cancelled row, shown in grey with a "cancelled" badge | `qf` includes `InvoiceNo` |
| Tick **Raw Solr query**, search `Country:united` | 0 results | String field needs the exact value |
| With **Raw Solr query** ticked, search `Country:"United Kingdom"` | 495,477 results | String field exact match |
| Untick **Raw Solr query**. Click **France** in the Country list | Only French rows. Click France again to remove the filter | `fq` + facets |
| Choose **Order status: Cancelled** | Only cancelled rows; counts are shown next to each option | `fq=IsCancelled:true` |
| Enter price min `10` and max `20`, click **Apply filters**, and choose **Sort by: Price high to low** | Prices between 10 and 20, highest first | Range `fq`, `sort` |
| Set the invoice dates to 2010-12-01 and 2010-12-31, then click **Apply filters** | 42,480 results (with no other filters) | Date range `fq` |
| Look at the boxes above the table | Total sales, average, min, and max for the current results | `stats` |
| Search `lantern`, then under **Boost** pick `France` with weight `5` | French rows move to the top and their scores go up. Pick **No boost** to compare | `bq` |
| Use **Next** and **Prev** under the table | 20 results per page | `start`, `rows` |
| Click **Reset** | Back to all 541,908 results | |

The country counts don't shrink when you pick a country. This is deliberate, so you can still see and switch to other countries. It uses Solr's tag and exclude feature (`{!tag=country}` on the filter and `{!ex=country}` on the facet). You can see both in the Solr request URL.

### 8.3 Test checklist: Learning examples tab

Every URL from Step 6 and Step 7 is listed on the left, grouped by topic. Click one to see:

- the explanation,
- the Solr URL (click it to open it directly in Solr),
- `numFound` and `QTime` (how many milliseconds Solr took),
- the full JSON response.

Suggested order: run **Country:united** and **Country:"United Kingdom"** one after the other. Then run **lantern with France boosted** and **lantern without boost**, and compare the scores.

### 8.4 Test checklist: Synonyms tab

1. Under **Test a word**, type `lamp` and click **Count**. Note the number.
2. Under **Add a synonym group**, type `lamp, lantern, light` and click **Add & reload**. The page saves the synonyms and reloads the collection for you. You should see a green "Added ... and reloaded" message.
3. Click **Count** for `lamp` again. The number goes up.
4. Go back to the **Search** tab and search `lamp`. Results now include lanterns and lights, highlighted.
5. In **Current synonyms**, click **Delete** next to `light` to remove it. The collection is reloaded automatically. Count again to see the number go down.

## Step 9: Stop, restart, and clean up

| Task | Command |
|---|---|
| Stop the website | Press `Ctrl + C` in the window running `server.py` |
| Stop Solr (keeps all data) | `docker stop my_solr` |
| Start Solr again later | `docker start my_solr`, then wait about 20 seconds |
| Check whether Solr is running | `docker ps` |
| Show Solr logs | `docker logs my_solr --tail 50` |
| Delete the container (the `solr_data` volume and your index are kept) | `docker rm -f my_solr` |
| Delete everything, including the index | `docker rm -f my_solr` then `docker volume rm solr_data` |

The collection, schema, synonyms, and documents are stored in the `solr_data` volume. After `docker stop` and `docker start`, you do **not** need to create the collection or load the data again.

If you delete the container and volume, repeat Steps 2 to 4.

**If your container was created without `-v solr_data:/var/solr`** (for example with the older `docker run -d -p 8983:8983 --name my_solr solr`), Docker stores the data in an unnamed volume. `docker stop` and `docker start` still keep everything, but after `docker rm` a new container will **not** see the old data. You'll need to repeat Steps 2 to 4. Use `docker inspect my_solr --format "{{json .Mounts}}"` to check which volume your container uses.

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `404 Client Error: Not Found for url: http://localhost:8983/solr/retail/config` | The `retail` collection doesn't exist | Step 3: `docker exec my_solr solr create -c retail` |
| `ConnectionError` / `Failed to establish a new connection` in the script | Solr isn't running or is still starting | `docker ps`; `docker start my_solr`; wait 20 seconds |
| `error during connect` from any `docker` command | Docker Desktop isn't running | Start Docker Desktop and wait for "Engine running" |
| `Bind for 0.0.0.0:8983 failed: port is already allocated` | Another Solr or container is using port 8983 | `docker ps -a` to find it and stop it, or map another port, e.g. `-p 8984:8983`, and change `8983` in the script and in `server.py` |
| `ModuleNotFoundError: No module named 'requests'` | Library not installed | `python -m pip install requests` |
| `FileNotFoundError` for `data.csv` | Wrong path in `CSV_FILE` | Fix the path at the top of `upload_products_solr.py` |
| `ERROR from Solr: ... unknown field` while uploading | The schema step failed, so the fields don't exist | Check the message printed after "Setting up schema"; delete and recreate the collection (Step 4.5), then run again |
| Website shows "Error: Cannot reach Solr at http://localhost:8983" | Solr isn't running | Start Solr; refresh the page |
| Website shows "Failed to fetch" or no results at all | Page was opened as a file, or `server.py` isn't running | Run `python server.py` and use http://localhost:8000 |
| `OSError: [WinError 10048]` when starting `server.py` | Port 8000 is in use (perhaps `server.py` is already running in another window) | Close the other one, or change `PORT` in `server.py` |
| `Country:united` gives 0 results | Expected: `Country` is a string field | Use the exact value: `Country:"United Kingdom"` |
| Synonyms have no effect | Collection not reloaded, or words not lowercase | Reload the collection (Step 7) and use lowercase words |
| Search results changed unexpectedly | A broad synonym (such as `light`) is active | Check the **Synonyms** tab and delete it |

## Quick start (after the first setup)

```powershell
# 1. Start Docker Desktop and wait for "Engine running"
# 2. Start Solr
docker start my_solr

# 3. Start the website (in its own window)
cd "C:\Users\352043\Desktop\New folder\frontend"
python server.py

# 4. Open http://localhost:8000 (website) and http://localhost:8983 (Solr Admin UI)
```

## Full setup from scratch (new PC)

```powershell
cd "C:\Users\352043\Desktop\New folder"
python -m pip install requests
docker run -d -p 8983:8983 -v solr_data:/var/solr --name my_solr solr
Start-Sleep -Seconds 30
docker exec my_solr solr create -c retail
python .\upload_products_solr.py
cd frontend
python server.py
# Open http://localhost:8000
```