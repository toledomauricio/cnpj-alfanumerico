# cnpj-alfanumerico
<<<<<<< HEAD

Validação e cálculo de dígito verificador de **CNPJ alfanumérico** (novo formato RFB, Julho/2026) e **CNPJ numérico** (legado).

**Isomórfico.** Roda em Node.js, Deno, Bun, browser e edge runtimes — mesmo `import`, mesmo código, zero configuração.

```
npm install cnpj-alfanumerico
```

---

## Isso é pra mim?

Sim, se você é dev brasileiro e:

- Precisa **adaptar um sistema legado** pro novo formato de CNPJ
- Vai **criar um sistema novo** depois de Julho/2026 e quer suportar os dois formatos
- Quer **calcular o dígito verificador** de um CNPJ alfanumérico
- Precisa **validar** se um CNPJ (novo ou antigo) tem DV correto

---

## API

4 funções. Zero dependências. Sem classes.

```js
import { calculateDV, isValid, format, clean } from 'cnpj-alfanumerico'
// ou: const { calculateDV, isValid, format, clean } = require('cnpj-alfanumerico')
```

> **Mask? Handled automatically.** All functions accept CNPJ **with or without mask** (`. / -`). The library always cleans the input before processing. If your system already removes the mask before calling the lib, it works the same way — `clean()` is idempotent and won't break on an already clean string.

### `calculateDV(cnpj)` → `string`

Calculates the 2 check digits from a 12-character base. Accepts masked or unmasked input.

```js
calculateDV('12ABC34501DE')         // → '35'
calculateDV('12.ABC.345/01DE')      // → '35' (with mask)
calculateDV('000000000001')         // → '91' (legacy numeric CNPJ)
calculateDV('90.021.382/0001')      // → '22'
```

### `isValid(cnpj)` → `boolean`

Validates format and check digits of a full 14-character CNPJ. **Never throws** — returns `false` for any invalid input.

```js
isValid('12.ABC.345/01DE-35')     // → true
isValid('12ABC34501DE35')         // → true (unmasked)
isValid('00.000.000/0001-91')     // → true (numeric CNPJ)
isValid('ABCDEFGHIJKL80')         // → true (fully alphabetic)

isValid('12.ABC.345/01DE-99')     // → false (wrong DV)
isValid('00.000.000/0000-00')     // → false (zeroed CNPJ)
isValid('')                       // → false
```

### `format(cnpj)` → `string`

Applies the mask `XX.XXX.XXX/XXXX-XX`. Requires 14 valid characters (12 alphanumeric + 2 digits). **Does not validate the DV** — formats even CNPJs with wrong check digits.

```js
format('12ABC34501DE35')           // → '12.ABC.345/01DE-35'
format('00000000000191')           // → '00.000.000/0001-91'
format('12ABC34501DE99')           // → '12.ABC.345/01DE-99' (wrong DV, still formats)
```

### `clean(cnpj)` → `string`

Removes `.`, `/` and `-`. Pure string operation, no validation.

```js
clean('12.ABC.345/01DE-35')        // → '12ABC34501DE35'
```

---

## CLI

```bash
# Calcular dígito verificador
npx cnpj-alfanumerico calc 12ABC34501DE
# → 35

# Validar CNPJ
npx cnpj-alfanumerico validate 12.ABC.345/01DE-35
# → 12.ABC.345/01DE-35 → Válido

# Formatar
npx cnpj-alfanumerico format 12ABC34501DE35
# → 12.ABC.345/01DE-35

# Limpar máscara
npx cnpj-alfanumerico clean 12.ABC.345/01DE-35
# → 12ABC34501DE35
```

---

## Como o algoritmo funciona

O CNPJ alfanumérico tem **14 posições**: 12 alfanuméricas (A-Z, 0-9) + 2 dígitos verificadores numéricos.

1. Cada caractere é convertido pelo seu valor ASCII menos 48 (código do `0`):
   - `0` = 48 − 48 = **0**
   - `9` = 57 − 48 = **9**
   - `A` = 65 − 48 = **17**
   - `Z` = 90 − 48 = **42**

2. Pesos fixos de 13 posições: `[6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]`

3. **DV1:** Soma dos 12 caracteres × pesos[1..12]. Resto ÷ 11. Se resto < 2 → DV = 0; senão DV = 11 − resto.

4. **DV2:** Soma dos 12 caracteres × pesos[0..11] + DV1 × pesos[12]. Mesma regra do módulo 11.

---

## O novo formato da Receita Federal

A partir de **Julho de 2026**, a Receita Federal do Brasil passa a emitir CNPJ no formato alfanumérico. Os CNPJs já existentes **não são alterados** — continuam válidos com seus 14 dígitos numéricos.

### Links oficiais

| Link | Descrição |
|------|-----------|
| [Página oficial do CNPJ Alfanumérico](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico) | Portal da Receita Federal sobre o projeto |
| [Notícia do lançamento](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2024/outubro/cnpj-tera-letras-e-numeros-a-partir-de-julho-de-2026) | Anúncio oficial da mudança (Out/2024) |
| [Perguntas Frequentes (PDF)](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) | FAQ oficial da Receita Federal |
| [Documentação técnica do DV](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj) | Manual de cálculo e arquivos de referência |
| [Simulador online](https://servicos.receitafederal.gov.br/servico/cnpj-alfa/simular) | Simule a geração de um CNPJ alfanumérico |
| Instrução Normativa RFB nº 2.229/2024 | Altera a IN RFB nº 2.119/2022 para instituir o formato alfanumérico |

### Estrutura

O CNPJ alfanumérico mantém 14 posições: `AA.AAA.AAA/AAAA-DV`

- **Posições 1 a 12:** alfanuméricas (A-Z, 0-9)
- **Posições 13 e 14:** dígitos verificadores numéricos (0-9)
- **Expansão de capacidade:** de ~100 milhões para quase **1 trilhão** de combinações possíveis

---

## Suporte a frameworks

A lib é isomórfica e funciona em qualquer runtime JS:

| Runtime | `import` | `require` |
|---------|----------|-----------|
| Node.js 18+ | ✅ | ✅ |
| Deno | ✅ | — |
| Bun | ✅ | ✅ |
| Next.js | ✅ | ✅ |
| Nuxt | ✅ | — |
| NestJS | ✅ | ✅ |
| Express | ✅ | ✅ |
| Vite / Vue | ✅ | — |
| Cloudflare Workers | ✅ | — |
| React Native | ✅ | — |

---

## Licença

MIT
