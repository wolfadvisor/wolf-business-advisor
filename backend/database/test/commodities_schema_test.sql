--
-- PostgreSQL database dump
--

\restrict H2CDtcvFcPqscERe7tS7zjBnx3RkZeYp1533GKM2vrwNtlFmZ2mzbP1OtFpJHBF

-- Dumped from database version 16.16 (Debian 16.16-1.pgdg13+1)
-- Dumped by pg_dump version 16.16 (Debian 16.16-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: contract_documents_document_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.contract_documents_document_type AS ENUM (
    'ICPO',
    'LOI',
    'FCO',
    'SPA',
    'IMPFA'
);


--
-- Name: contract_payments_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.contract_payments_status AS ENUM (
    'Pending',
    'Received',
    'Overdue'
);


--
-- Name: contracts_contract_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.contracts_contract_type AS ENUM (
    'Sugar/Grain',
    'Fuel'
);


--
-- Name: contracts_risk_classification; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.contracts_risk_classification AS ENUM (
    'VERDE',
    'AMARELO',
    'VERMELHO'
);


--
-- Name: contracts_stage; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.contracts_stage AS ENUM (
    'ICPO',
    'FCO',
    'SPA',
    'IMPFA',
    'Shipment'
);


--
-- Name: contracts_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.contracts_status AS ENUM (
    'Draft',
    'Signed',
    'Closed'
);


--
-- Name: fuel_products_transport_mode; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.fuel_products_transport_mode AS ENUM (
    'Tanker',
    'Pipeline'
);


--
-- Name: fuel_products_unit; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.fuel_products_unit AS ENUM (
    'MT',
    'BBL',
    'Gallons'
);


--
-- Name: icpo_analysis_classificacao; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.icpo_analysis_classificacao AS ENUM (
    'VERDE',
    'AMARELO',
    'VERMELHO'
);


--
-- Name: incoterms_category; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.incoterms_category AS ENUM (
    'General',
    'Fuel'
);


--
-- Name: sugar_grain_products_delivery_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sugar_grain_products_delivery_type AS ENUM (
    'FCL',
    'Bulk',
    'Breakbulk'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: broker_commissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.broker_commissions (
    commission_usd numeric(15,2) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    broker_id uuid NOT NULL,
    contract_id uuid NOT NULL
);


--
-- Name: brokers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.brokers (
    full_name character varying(100),
    email character varying(100),
    phone character varying(50),
    company_name character varying(100),
    company_registration character varying(50),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: clients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clients (
    notes text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_id uuid NOT NULL
);


--
-- Name: companies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.companies (
    name character varying(150) NOT NULL,
    address text,
    country character varying(50),
    company_registration_number character varying(50),
    tax_number character varying(50),
    email character varying(100),
    phone character varying(50),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: company_bank_details; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.company_bank_details (
    bank_name character varying(100),
    account_number character varying(100),
    swift_code character varying(50),
    iban character varying(50),
    currency character varying(10),
    country character varying(50),
    notes text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_id uuid NOT NULL
);


--
-- Name: company_representatives; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.company_representatives (
    full_name character varying(100),
    designation character varying(100),
    email character varying(100),
    phone character varying(50),
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_id uuid NOT NULL
);


--
-- Name: contract_documents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contract_documents (
    document_type public.contract_documents_document_type,
    file_path character varying(255),
    document_code character varying(100),
    issued_by character varying(100),
    issued_at date,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_id uuid NOT NULL
);


--
-- Name: contract_payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contract_payments (
    shipment_number integer NOT NULL,
    percentage numeric(5,2) NOT NULL,
    amount_usd numeric(15,2) NOT NULL,
    trigger_event character varying(150),
    trigger_document character varying(150),
    status public.contract_payments_status DEFAULT 'Pending'::public.contract_payments_status,
    due_date date,
    received_date date,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_id uuid NOT NULL
);


--
-- Name: contract_payments_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contract_payments_history (
    shipment_number integer NOT NULL,
    percentage_old numeric(5,2) NOT NULL,
    percentage_new numeric(5,2) NOT NULL,
    amount_old numeric(15,2) NOT NULL,
    amount_new numeric(15,2) NOT NULL,
    changed_at date NOT NULL,
    reason text,
    document_ref character varying(100),
    changed_by character varying(100),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_id uuid NOT NULL,
    contract_payment_id uuid NOT NULL
);


--
-- Name: contracts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contracts (
    total_volume numeric(15,2) NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    months integer,
    start_date date NOT NULL,
    contract_type public.contracts_contract_type NOT NULL,
    total_contract_value numeric(20,2),
    currency character varying(10) DEFAULT 'USD'::character varying,
    stage public.contracts_stage DEFAULT 'ICPO'::public.contracts_stage,
    status public.contracts_status DEFAULT 'Draft'::public.contracts_status,
    contract_code character varying(50),
    seller_transaction_code character varying(50),
    buyer_transaction_code character varying(50),
    destination_port character varying(150),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    origin_port character varying(150) DEFAULT 'Port of Santos, Brazil'::character varying,
    packaging character varying(100),
    inspection_company character varying(100),
    payment_terms text,
    risk_score integer,
    risk_classification public.contracts_risk_classification,
    risk_analyzed_at timestamp with time zone,
    risk_details json,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    client_id uuid NOT NULL,
    fuel_product_id uuid,
    incoterm_id uuid,
    sugar_grain_product_id uuid
);


--
-- Name: external_indexes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.external_indexes (
    name character varying(100),
    source_url text,
    value numeric(15,4),
    currency character varying(10),
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: fuel_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fuel_products (
    name character varying(100),
    transport_mode public.fuel_products_transport_mode,
    unit public.fuel_products_unit,
    spec text,
    origin_country character varying(100),
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    category_id uuid
);


--
-- Name: icpo_analysis; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.icpo_analysis (
    analisado_em timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    pais_comprador character varying(100),
    volume_mt numeric(15,2),
    preco_fob numeric(10,2),
    forma_pagamento character varying(50),
    porto_destino character varying(150),
    score_total integer,
    score_maximo integer,
    percentual numeric(5,1),
    classificacao public.icpo_analysis_classificacao,
    recomendacao text,
    detalhe_historico text,
    detalhe_preco text,
    detalhe_pagamento text,
    detalhe_destino text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_id uuid NOT NULL
);


--
-- Name: incoterms; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incoterms (
    code character varying(10) NOT NULL,
    description character varying(100),
    category public.incoterms_category DEFAULT 'General'::public.incoterms_category,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: payment_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_types (
    name character varying(50) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    issue_date date NOT NULL,
    expire_date date,
    amount_usd numeric(15,2) NOT NULL,
    status character varying(50),
    notes text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_id uuid NOT NULL,
    payment_type_id uuid
);


--
-- Name: product_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_categories (
    name character varying(50) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: shipments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipments (
    shipment_number integer DEFAULT 1 NOT NULL,
    shipment_date date,
    volume numeric(15,2) NOT NULL,
    unit character varying(10),
    document_status character varying(100),
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_id uuid NOT NULL
);


--
-- Name: sugar_grain_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sugar_grain_products (
    name character varying(100) NOT NULL,
    packaging_type character varying(20) DEFAULT '50kg'::character varying,
    delivery_type public.sugar_grain_products_delivery_type,
    unit character varying(10) DEFAULT 'MT'::character varying,
    spec text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    category_id uuid
);


--
-- Name: broker_commissions idx_16479_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.broker_commissions
    ADD CONSTRAINT idx_16479_primary PRIMARY KEY (id);


--
-- Name: brokers idx_16482_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brokers
    ADD CONSTRAINT idx_16482_primary PRIMARY KEY (id);


--
-- Name: clients idx_16486_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT idx_16486_primary PRIMARY KEY (id);


--
-- Name: companies idx_16491_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT idx_16491_primary PRIMARY KEY (id);


--
-- Name: company_bank_details idx_16497_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company_bank_details
    ADD CONSTRAINT idx_16497_primary PRIMARY KEY (id);


--
-- Name: company_representatives idx_16502_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company_representatives
    ADD CONSTRAINT idx_16502_primary PRIMARY KEY (id);


--
-- Name: contract_documents idx_16505_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_documents
    ADD CONSTRAINT idx_16505_primary PRIMARY KEY (id);


--
-- Name: contract_payments idx_16509_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_payments
    ADD CONSTRAINT idx_16509_primary PRIMARY KEY (id);


--
-- Name: contract_payments_history idx_16516_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_payments_history
    ADD CONSTRAINT idx_16516_primary PRIMARY KEY (id);


--
-- Name: contracts idx_16522_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT idx_16522_primary PRIMARY KEY (id);


--
-- Name: external_indexes idx_16532_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.external_indexes
    ADD CONSTRAINT idx_16532_primary PRIMARY KEY (id);


--
-- Name: fuel_products idx_16538_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fuel_products
    ADD CONSTRAINT idx_16538_primary PRIMARY KEY (id);


--
-- Name: icpo_analysis idx_16543_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.icpo_analysis
    ADD CONSTRAINT idx_16543_primary PRIMARY KEY (id);


--
-- Name: incoterms idx_16549_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incoterms
    ADD CONSTRAINT idx_16549_primary PRIMARY KEY (id);


--
-- Name: payment_types idx_16553_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_types
    ADD CONSTRAINT idx_16553_primary PRIMARY KEY (id);


--
-- Name: payments idx_16556_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT idx_16556_primary PRIMARY KEY (id);


--
-- Name: product_categories idx_16561_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT idx_16561_primary PRIMARY KEY (id);


--
-- Name: shipments idx_16564_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT idx_16564_primary PRIMARY KEY (id);


--
-- Name: sugar_grain_products idx_16568_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sugar_grain_products
    ADD CONSTRAINT idx_16568_primary PRIMARY KEY (id);


--
-- Name: idx_16479_fk_bc_broker; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16479_fk_bc_broker ON public.broker_commissions USING btree (broker_id);


--
-- Name: idx_16479_fk_bc_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16479_fk_bc_contract ON public.broker_commissions USING btree (contract_id);


--
-- Name: idx_16486_fk_client_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16486_fk_client_company ON public.clients USING btree (company_id);


--
-- Name: idx_16491_company_registration_number; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_16491_company_registration_number ON public.companies USING btree (company_registration_number);


--
-- Name: idx_16497_fk_bank_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16497_fk_bank_company ON public.company_bank_details USING btree (company_id);


--
-- Name: idx_16502_fk_rep_company; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16502_fk_rep_company ON public.company_representatives USING btree (company_id);


--
-- Name: idx_16505_document_code; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_16505_document_code ON public.contract_documents USING btree (document_code);


--
-- Name: idx_16505_fk_doc_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16505_fk_doc_contract ON public.contract_documents USING btree (contract_id);


--
-- Name: idx_16509_fk_cp_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16509_fk_cp_contract ON public.contract_payments USING btree (contract_id);


--
-- Name: idx_16516_fk_cph_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16516_fk_cph_contract ON public.contract_payments_history USING btree (contract_id);


--
-- Name: idx_16516_fk_cph_payment; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16516_fk_cph_payment ON public.contract_payments_history USING btree (contract_payment_id);


--
-- Name: idx_16522_fk_contract_client; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16522_fk_contract_client ON public.contracts USING btree (client_id);


--
-- Name: idx_16522_fk_contract_fp; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16522_fk_contract_fp ON public.contracts USING btree (fuel_product_id);


--
-- Name: idx_16522_fk_contract_incoterm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16522_fk_contract_incoterm ON public.contracts USING btree (incoterm_id);


--
-- Name: idx_16522_fk_contract_sgp; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16522_fk_contract_sgp ON public.contracts USING btree (sugar_grain_product_id);


--
-- Name: idx_16538_fk_fp_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16538_fk_fp_category ON public.fuel_products USING btree (category_id);


--
-- Name: idx_16543_fk_analysis_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16543_fk_analysis_contract ON public.icpo_analysis USING btree (contract_id);


--
-- Name: idx_16549_code; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_16549_code ON public.incoterms USING btree (code);


--
-- Name: idx_16553_name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_16553_name ON public.payment_types USING btree (name);


--
-- Name: idx_16556_fk_payment_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16556_fk_payment_contract ON public.payments USING btree (contract_id);


--
-- Name: idx_16556_fk_payment_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16556_fk_payment_type ON public.payments USING btree (payment_type_id);


--
-- Name: idx_16561_name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_16561_name ON public.product_categories USING btree (name);


--
-- Name: idx_16564_fk_shipment_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16564_fk_shipment_contract ON public.shipments USING btree (contract_id);


--
-- Name: idx_16568_fk_sgp_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_16568_fk_sgp_category ON public.sugar_grain_products USING btree (category_id);


--
-- Name: icpo_analysis fk_analysis_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.icpo_analysis
    ADD CONSTRAINT fk_analysis_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: company_bank_details fk_bank_company; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company_bank_details
    ADD CONSTRAINT fk_bank_company FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: broker_commissions fk_bc_broker; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.broker_commissions
    ADD CONSTRAINT fk_bc_broker FOREIGN KEY (broker_id) REFERENCES public.brokers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: broker_commissions fk_bc_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.broker_commissions
    ADD CONSTRAINT fk_bc_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: clients fk_client_company; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT fk_client_company FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contracts fk_contract_client; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT fk_contract_client FOREIGN KEY (client_id) REFERENCES public.clients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contracts fk_contract_fp; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT fk_contract_fp FOREIGN KEY (fuel_product_id) REFERENCES public.fuel_products(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contracts fk_contract_incoterm; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT fk_contract_incoterm FOREIGN KEY (incoterm_id) REFERENCES public.incoterms(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contracts fk_contract_sgp; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT fk_contract_sgp FOREIGN KEY (sugar_grain_product_id) REFERENCES public.sugar_grain_products(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contract_payments fk_cp_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_payments
    ADD CONSTRAINT fk_cp_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contract_payments_history fk_cph_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_payments_history
    ADD CONSTRAINT fk_cph_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contract_payments_history fk_cph_payment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_payments_history
    ADD CONSTRAINT fk_cph_payment FOREIGN KEY (contract_payment_id) REFERENCES public.contract_payments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: contract_documents fk_doc_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_documents
    ADD CONSTRAINT fk_doc_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: fuel_products fk_fp_category; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fuel_products
    ADD CONSTRAINT fk_fp_category FOREIGN KEY (category_id) REFERENCES public.product_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payments fk_payment_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payment_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payments fk_payment_type; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payment_type FOREIGN KEY (payment_type_id) REFERENCES public.payment_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: company_representatives fk_rep_company; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company_representatives
    ADD CONSTRAINT fk_rep_company FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: sugar_grain_products fk_sgp_category; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sugar_grain_products
    ADD CONSTRAINT fk_sgp_category FOREIGN KEY (category_id) REFERENCES public.product_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: shipments fk_shipment_contract; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT fk_shipment_contract FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict H2CDtcvFcPqscERe7tS7zjBnx3RkZeYp1533GKM2vrwNtlFmZ2mzbP1OtFpJHBF

